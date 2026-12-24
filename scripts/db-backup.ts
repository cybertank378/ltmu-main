import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import {
  createReadStream,
  createWriteStream,
  mkdirSync,
  readdirSync,
  statSync,
  unlinkSync,
} from "node:fs";
import path from "node:path";
import { pipeline } from "node:stream/promises";
import { createGzip } from "node:zlib";

try {
  process.loadEnvFile();
} catch {
  // Abaikan jika .env tidak ada (mis. mode CI / env disuntik langsung)
}

interface BackupOptions {
  readonly mode: "docker" | "local";
  readonly container: string;
  readonly user: string;
  readonly database: string;
  readonly outDir: string;
  readonly compress: boolean;
  readonly keep: number;
}

function getArgValue(args: readonly string[], prefix: string): string | null {
  const match = args.find((arg) => arg.startsWith(`${prefix}=`));
  return match ? match.slice(prefix.length + 1).trim() : null;
}

function parseOptions(argv: readonly string[]): BackupOptions {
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
  const compress = !argv.includes("--no-gzip");
  const rawKeep = getArgValue(argv, "--keep");
  const keep = rawKeep !== null ? Math.max(1, Number(rawKeep) || 14) : 14;

  return { mode, container, user, database, outDir, compress, keep };
}

function formatTimestamp(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate()),
    "_",
    pad(date.getHours()),
    pad(date.getMinutes()),
    pad(date.getSeconds()),
  ].join("");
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

async function computeSha256(filePath: string): Promise<string> {
  const hash = createHash("sha256");
  for await (const chunk of createReadStream(filePath)) {
    hash.update(chunk);
  }
  return hash.digest("hex");
}

function pruneOldBackups(outDir: string, database: string, keep: number): void {
  const prefix = `${database}_`;
  const files = readdirSync(outDir)
    .filter(
      (name) =>
        name.startsWith(prefix) &&
        (name.endsWith(".sql.gz") || name.endsWith(".sql")),
    )
    .map((name) => {
      const fullPath = path.join(outDir, name);
      return { name, fullPath, mtimeMs: statSync(fullPath).mtimeMs };
    })
    .sort((a, b) => b.mtimeMs - a.mtimeMs);

  const toDelete = files.slice(keep);
  for (const file of toDelete) {
    unlinkSync(file.fullPath);
    console.info(`Backup lama dihapus (retensi ${keep}): ${file.name}`);
  }
}

async function runBackup(): Promise<void> {
  const options = parseOptions(process.argv.slice(2));
  mkdirSync(options.outDir, { recursive: true });

  const ext = options.compress ? "sql.gz" : "sql";
  const fileName = `${options.database}_${formatTimestamp(new Date())}.${ext}`;
  const targetPath = path.join(options.outDir, fileName);

  const dumpArgs = [
    "--clean",
    "--if-exists",
    "--no-owner",
    "--no-privileges",
    "--format=plain",
  ];

  let command: string;
  let args: string[];

  if (options.mode === "docker") {
    command = "docker";
    args = [
      "exec",
      options.container,
      "pg_dump",
      "-U",
      options.user,
      "-d",
      options.database,
      ...dumpArgs,
    ];
    console.info(
      `Membuat backup Docker (${options.container}/${options.database}) -> ${targetPath}`,
    );
  } else {
    const rawUrl = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
    if (!rawUrl) {
      throw new Error(
        "DIRECT_URL atau DATABASE_URL tidak ditemukan di environment / .env.",
      );
    }
    command = "pg_dump";
    args = [sanitizeDirectUrl(rawUrl), ...dumpArgs];
    console.info(`Membuat backup lokal (Prisma/PostgreSQL) -> ${targetPath}`);
  }

  const child = spawn(command, args, {
    stdio: ["ignore", "pipe", "pipe"],
  });

  const stderrChunks: Buffer[] = [];
  child.stderr.on("data", (chunk: Buffer) => stderrChunks.push(chunk));

  const exitPromise = new Promise<number | null>((resolve, reject) => {
    child.on("error", reject);
    child.on("close", resolve);
  });

  const writeStream = createWriteStream(targetPath);
  const streamPromise = options.compress
    ? pipeline(child.stdout, createGzip({ level: 9 }), writeStream)
    : pipeline(child.stdout, writeStream);

  const [exitCode] = await Promise.all([exitPromise, streamPromise]);
  if (exitCode !== 0) {
    try {
      unlinkSync(targetPath);
    } catch {
      // Abaikan jika file gagal dihapus
    }
    const stderr = Buffer.concat(stderrChunks).toString("utf8").trim();
    throw new Error(
      `pg_dump gagal (exit ${String(exitCode)}): ${stderr || "unknown error"}`,
    );
  }

  const sizeBytes = statSync(targetPath).size;
  const sha256 = await computeSha256(targetPath);
  console.info(
    `Backup berhasil: ${fileName} (${(sizeBytes / 1024).toFixed(1)} KB)`,
  );
  console.info(`SHA-256: ${sha256}`);

  pruneOldBackups(options.outDir, options.database, options.keep);
}

runBackup().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`[db-backup] ${message}`);
  process.exitCode = 1;
});
