import { readFileSync } from "node:fs";
import path from "node:path";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../src/generated/prisma/client.js";

try {
  process.loadEnvFile();
} catch {
  // Ignore when .env file does not exist
}

function parseSimpleCsv(filePath: string): Record<string, string>[] {
  const raw = readFileSync(filePath, "utf-8").replace(/^\uFEFF/, "");
  const lines = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  if (lines.length < 2) {
    return [];
  }

  const headers = lines[0].split(",").map((h) => h.trim());
  return lines.slice(1).map((line) => {
    const values = line.split(",").map((v) => v.trim());
    const row: Record<string, string> = {};
    for (let i = 0; i < headers.length; i += 1) {
      row[headers[i]] = values[i] ?? "";
    }
    return row;
  });
}

async function seed(): Promise<void> {
  const connectionString =
    process.env.DATABASE_URL ??
    "postgresql://postgres:postgres@localhost:5432/db_ltmnu_portal?schema=public";
  const adapter = new PrismaPg({ connectionString });
  const prisma = new PrismaClient({ adapter });

  const dataDir = path.join(process.cwd(), "prisma", "seed", "data");

  try {
    const districts = parseSimpleCsv(path.join(dataDir, "districts.csv"));
    const districtMap = new Map<string, string>();

    for (const row of districts) {
      const district = await prisma.district.upsert({
        where: { code: row.code },
        update: { name: row.name },
        create: { code: row.code, name: row.name },
      });
      districtMap.set(row.code, district.id);
    }

    const villages = parseSimpleCsv(path.join(dataDir, "villages.csv"));
    for (const row of villages) {
      const districtId = districtMap.get(row.districtCode);
      if (!districtId) {
        continue;
      }
      await prisma.village.upsert({
        where: { code: row.code },
        update: { name: row.name, districtId },
        create: { code: row.code, name: row.name, districtId },
      });
    }

    const facilities = parseSimpleCsv(path.join(dataDir, "facilities.csv"));
    for (const row of facilities) {
      await prisma.facilityMaster.upsert({
        where: { code: row.code },
        update: { name: row.name, category: row.category },
        create: { code: row.code, name: row.name, category: row.category },
      });
    }

    const indicators = parseSimpleCsv(path.join(dataDir, "indicators.csv"));
    for (const row of indicators) {
      await prisma.indicatorMaster.upsert({
        where: { code: row.code },
        update: {
          name: row.name,
          dimension: row.dimension,
          weight: Number(row.weight) || 1,
        },
        create: {
          code: row.code,
          name: row.name,
          dimension: row.dimension,
          weight: Number(row.weight) || 1,
        },
      });
    }

    console.info(
      `Seed selesai: ${districts.length} kecamatan, ${villages.length} kelurahan, ${facilities.length} fasilitas, ${indicators.length} indikator.`,
    );
  } finally {
    await prisma.$disconnect();
  }
}

seed().catch((error: unknown) => {
  console.error("Gagal menjalankan seed:", error);
  process.exit(1);
});
