import { spawn, spawnSync } from "node:child_process";
import { createReadStream, existsSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { pipeline } from "node:stream/promises";
import { createGunzip } from "node:zlib";

try {
  process.loadEnvFile();
} catch {
  // Abaikan jika .env tidak ada
}

interface RestoreOptions {
  readonly mode: "docker" | "local";
  readonly container: string;
  readonly user: string;
  readonly database: string;
  readonly filePath: string;
  readonly confirmed: boolean;
  readonly ensurePgbouncer: boolean;
  readonly restartServices: boolean;
}

const PGBOUNCER_AUTH_SQL = `
CREATE SCHEMA IF NOT EXISTS pgbouncer;
GRANT USAGE ON SCHEMA pgbouncer TO pgbouncer_auth;
CREATE OR REPLACE FUNCTION pgbouncer.user_lookup(p_user text)
 RETURNS TABLE(uname text, phash text)
 LANGUAGE sql
 SECURITY DEFINER
AS $function$
  SELECT usename::text, passwd::text FROM pg_shadow WHERE usename = p_user;
$function$;
REVOKE ALL ON FUNCTION pgbouncer.user_lookup(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION pgbouncer.user_lookup(text) TO pgbouncer_auth;
`.trim();

function getArgValue(args: readonly string[], prefix: string): string | null {
  const match = args.find((arg) => arg.startsWith(`${prefix}=`));
  return match ? match.slice(prefix.length + 1).trim() : null;
}

function findLatestBackup(outDir: string, database: string): string {
  if (!existsSync(outDir)) {
    throw new Error(`Direktori backup tidak ditemukan: ${outDir}`);
  }
  const prefix = `${database}_`;
  const candidates = readdirSync(outDir)
    .filter(
      (name) =>
        name.startsWith(prefix) &&
        (name.endsWith(".sql.gz") || name.endsWith(".sql")),
    )
    .map((name) => {
      const fullPath = path.join(outDir, name);
      return { fullPath, mtimeMs: statSync(fullPath).mtimeMs };
    })
    .sort((a, b) => b.mtimeMs - a.mtimeMs);

  const latest = candidates[0];
  if (!latest) {
    throw new Error(
      `Tidak ada file backup untuk database "${database}" di ${outDir}.`,
    );
  }
  return latest.fullPath;
}

function sanitizeDirectUrl(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    parsed.searchParams.delete("schema");
    parsed.searchParams.delete("pgbouncer");
    parsed.searchParams.delete("connection_limit");
    return parsed.toString();
  } catch {
    return rawUrl;
  }
}

function parseOptions(argv: readonly string[]): RestoreOptions {
  const isDocker = argv.includes("--docker");
  const isLocal = argv.includes("--local");
  const mode: "docker" | "local" = isDocker
    ? "docker"
    : isLocal
      ? "local"
      : "docker";

  const container =
    getArgValue(argv, "--container") ??
    process.env.DB_BACKUP_CONTAINER ??
    "saas-postgres";
  const user =
    getArgValue(argv, "--user") ?? process.env.DB_BACKUP_USER ?? "saas_admin";
  const database =
    getArgValue(argv, "--db") ??
    process.env.DB_BACKUP_NAME ??
    "db_ltmnu_portal";
  const outDir = path.resolve(
    process.cwd(),
    getArgValue(argv, "--out") ?? "backups",
  );
  const explicitFile = getArgValue(argv, "--file");
  const useLatest = argv.includes("--latest");

  const filePath = explicitFile
    ? path.resolve(process.cwd(), explicitFile)
    : useLatest
      ? findLatestBackup(outDir, database)
      : "";

  if (!filePath || !existsSync(filePath)) {
    throw new Error(
      "Tentukan file backup dengan --file=<path> atau gunakan --latest.",
    );
  }

  return {
    mode,
    container,
    user,
    database,
    filePath,
    confirmed: argv.includes("--confirm"),
    ensurePgbouncer: argv.includes("--ensure-pgbouncer"),
    restartServices: argv.includes("--restart"),
  };
}

function ensureDockerPgbouncerAuth(options: RestoreOptions): void {
  console.info("Memastikan fungsi pgbouncer.user_lookup tersedia...");
  const result = spawnSync(
    "docker",
    [
      "exec",
      "-i",
      options.container,
      "psql",
      "-U",
      options.user,
      "-d",
      options.database,
      "-v",
      "ON_ERROR_STOP=1",
    ],
    {
      input: PGBOUNCER_AUTH_SQL,
      stdio: ["pipe", "inherit", "inherit"],
    },
  );
  if (result.status !== 0) {
    throw new Error("Gagal memastikan fungsi pgbouncer.user_lookup.");
  }
}

async function runRestore(): Promise<void> {
  const options = parseOptions(process.argv.slice(2));
  if (!options.confirmed) {
    throw new Error(
      `Restore bersifat destruktif dan akan menimpa tabel di "${options.database}". Tambahkan flag --confirm untuk melanjutkan.\nContoh: npx tsx scripts/db-restore.ts --${options.mode} --file="${options.filePath}" --confirm`,
    );
  }

  const isGzipped = options.filePath.endsWith(".gz");
  let command: string;
  let args: string[];

  if (options.mode === "docker") {
    command = "docker";
    args = [
      "exec",
      "-i",
      options.container,
      "psql",
      "-U",
      options.user,
      "-d",
      options.database,
      "-v",
      "ON_ERROR_STOP=1",
    ];
    console.info(
      `Restore Docker (${options.filePath}) -> ${options.container}/${options.database}`,
    );
  } else {
    const rawUrl = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
    if (!rawUrl) {
      throw new Error(
        "DIRECT_URL atau DATABASE_URL tidak ditemukan di environment / .env.",
      );
    }
    command = "psql";
    args = [sanitizeDirectUrl(rawUrl), "-v", "ON_ERROR_STOP=1"];
    console.info(`Restore lokal (${options.filePath}) -> PostgreSQL`);
  }

  const child = spawn(command, args, {
    stdio: ["pipe", "pipe", "pipe"],
  });

  const stderrChunks: Buffer[] = [];
  child.stderr.on("data", (chunk: Buffer) => stderrChunks.push(chunk));
  child.stdout.resume();

  const exitPromise = new Promise<number | null>((resolve, reject) => {
    child.on("error", reject);
    child.on("close", resolve);
  });

  const readStream = createReadStream(options.filePath);
  const streamPromise = isGzipped
    ? pipeline(readStream, createGunzip(), child.stdin)
    : pipeline(readStream, child.stdin);

  const [exitCode] = await Promise.all([exitPromise, streamPromise]);
  if (exitCode !== 0) {
    const stderr = Buffer.concat(stderrChunks).toString("utf8").trim();
    throw new Error(
      `psql restore gagal (exit ${String(exitCode)}): ${stderr || "unknown error"}`,
    );
  }

  console.info(`Restore berhasil dari: ${path.basename(options.filePath)}`);

  if (options.mode === "docker" && options.ensurePgbouncer) {
    ensureDockerPgbouncerAuth(options);
  }

  if (options.mode === "docker" && options.restartServices) {
    console.info("Me-restart saas-pgbouncer dan ltmnu-portal-app...");
    spawnSync("docker", ["restart", "saas-pgbouncer", "ltmnu-portal-app"], {
      stdio: "inherit",
    });
  }
}

runRestore().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`[db-restore] ${message}`);
  process.exitCode = 1;
});
