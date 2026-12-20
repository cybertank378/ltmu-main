import { readFileSync } from "node:fs";
import path from "node:path";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { PrismaClient } from "../src/generated/prisma/client.js";

try {
  process.loadEnvFile();
} catch {
  // Ignore when .env is absent in CI/CD
}

const connectionString =
  process.env.DATABASE_URL ??
  "postgresql://postgres:postgres@localhost:5432/db_ltmnu_portal?schema=public";

const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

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

async function seedRegionAndMasterData(): Promise<void> {
  const dataDir = path.join(process.cwd(), "prisma", "seed", "data");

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
    `Master data seeded: ${districts.length} kecamatan, ${villages.length} kelurahan, ${facilities.length} fasilitas, ${indicators.length} indikator.`,
  );
}

async function seedCmsDefaults(): Promise<void> {
  // Autentikasi akun & password dikelola penuh oleh SSO Takmir Digital (zero local passwords).
  await prisma.organizationProfile.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      name: "PC LTMNU Kota Tangerang",
      tagline:
        "Lembaga Takmir Masjid Nahdlatul Ulama Kota Tangerang — Memakmurkan Masjid, Menyejahterakan Umat",
      vision:
        "Terwujudnya masjid-masjid di Kota Tangerang yang makmur, transparan, inklusif, dan berdaya secara manajemen Idarah, Imarah, dan Riayah berbasis nilai Ahlussunnah wal Jama'ah An-Nahdliyah.",
      missionJson: [
        "Menguatkan tata kelola administrasi dan digitalisasi takmir di 13 kecamatan dan 104 kelurahan Kota Tangerang.",
        "Mendorong transparansi pengelolaan kas masjid, ZISWAF, dan program kemakmuran umat.",
        "Mengembangkan program dakwah moderat, khutbah berkualitas, dan pemberdayaan marbot serta jamaah.",
        "Menyediakan jejaring kolaborasi dan crowdfunding kemakmuran sarana ibadah antar-masjid.",
      ],
      skNumber: "SK PCNU Kota Tangerang No. 014/PC.LTMNU/A.II/01/2025",
      skIssuedAt: new Date("2025-01-15T00:00:00.000Z"),
      secretariatAddress:
        "Gedung PCNU Kota Tangerang, Jl. Jenderal Sudirman, Cikokol, Kec. Tangerang, Kota Tangerang, Banten 15117",
      mapsExternalUrl: "https://maps.google.com/?q=PCNU+Kota+Tangerang",
      email: "sekretariat@ltmnukotatangerang.com",
      phone: "(021) 5579-0000",
      whatsappNumber: "6281200001234",
    },
  });

  await prisma.siteSetting.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      siteName: "LTMNU Kota Tangerang",
      whatsappNumber: "6281200001234",
      whatsappGreeting:
        "Assalamu'alaikum, saya ingin menghubungi Sekretariat PC LTMNU Kota Tangerang.",
      email: "sekretariat@ltmnukotatangerang.com",
      address:
        "Gedung PCNU Kota Tangerang, Jl. Jenderal Sudirman, Cikokol, Kec. Tangerang, Kota Tangerang, Banten 15117",
      socialLinksJson: {
        instagram: "https://instagram.com/ltmnukotatangerang",
        youtube: "https://youtube.com/@ltmnukotatangerang",
        facebook: "https://facebook.com/ltmnukotatangerang",
      },
      seoDefaultTitle: "LTMNU Kota Tangerang — Portal Resmi Kemakmuran Masjid",
      seoDefaultDesc:
        "Portal resmi Lembaga Takmir Masjid Nahdlatul Ulama Kota Tangerang: program prioritas, crowdfunding kemakmuran masjid, transparansi keuangan, khutbah Jumat, dan berita dakwah.",
    },
  });

  const existingTimelineCount = await prisma.organizationTimeline.count();
  if (existingTimelineCount === 0) {
    await prisma.organizationTimeline.createMany({
      data: [
        {
          yearLabel: "1926",
          title: "Masjid Sebagai Pusat Pergerakan",
          description:
            "Sejak awal berdirinya, Nahdlatul Ulama menjadikan masjid sebagai pusat dakwah, pengajian, pendidikan, dan konsolidasi umat.",
          sortOrder: 1,
          isActive: true,
        },
        {
          yearLabel: "1971",
          title: "Pembentukan HTMI",
          description:
            "Didirikan di Surabaya dengan nama Hai'ah Ta'miril Masjid Indonesia (HTMI) sebagai lembaga yang menangani pengembangan dan pemberdayaan masjid.",
          sortOrder: 2,
          isActive: true,
        },
        {
          yearLabel: "2004",
          title: "Perubahan Menjadi LTMI",
          description:
            "Melalui Muktamar NU ke-31 di Donohudan, Boyolali, nama HTMI berubah menjadi Lembaga Takmir Masjid Indonesia (LTMI).",
          sortOrder: 3,
          isActive: true,
        },
        {
          yearLabel: "2010",
          title: "Perubahan Menjadi LTMNU",
          description:
            "Melalui Muktamar NU ke-32 di Makassar, nama lembaga ditetapkan menjadi Lembaga Takmir Masjid Nahdlatul Ulama (LTMNU).",
          sortOrder: 4,
          isActive: true,
        },
        {
          yearLabel: "Kini",
          title: "Perkembangan Saat Ini",
          description:
            "LTMNU terus mengembangkan peran strategis dalam pembinaan takmir, pemetaan masjid, penguatan tata kelola, digitalisasi, dan pemberdayaan masjid sebagai pusat peradaban umat.",
          sortOrder: 5,
          isActive: true,
        },
      ],
    });
  }

  console.info(
    "Unified seed completed: Master Wilayah, OrganizationProfile, SiteSetting, and OrganizationTimeline ready (SSO Auth delegated to Takmir Digital).",
  );
}

async function main(): Promise<void> {
  await seedRegionAndMasterData();
  await seedCmsDefaults();
}

main()
  .catch((error: unknown) => {
    console.error("Failed to seed database:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
