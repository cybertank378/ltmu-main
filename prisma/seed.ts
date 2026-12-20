import { PrismaPg } from "@prisma/adapter-pg";
import argon2 from "argon2";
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

async function main(): Promise<void> {
  const superAdminPassword =
    process.env.SEED_SUPER_ADMIN_PASSWORD ?? "LtmnuAdmin#2026!";
  const bendaharaPassword =
    process.env.SEED_BENDAHARA_PASSWORD ?? "LtmnuBendahara#2026!";

  const [superAdminHash, bendaharaHash] = await Promise.all([
    argon2.hash(superAdminPassword, { type: argon2.argon2id }),
    argon2.hash(bendaharaPassword, { type: argon2.argon2id }),
  ]);

  const superAdmin = await prisma.user.upsert({
    where: { email: "admin@ltmnukotatangerang.com" },
    update: {
      name: "Super Admin PC LTMNU Kota Tangerang",
      role: "SUPER_ADMIN",
      isActive: true,
    },
    create: {
      name: "Super Admin PC LTMNU Kota Tangerang",
      email: "admin@ltmnukotatangerang.com",
      passwordHash: superAdminHash,
      role: "SUPER_ADMIN",
      isActive: true,
    },
  });

  await prisma.user.upsert({
    where: { email: "bendahara@ltmnukotatangerang.com" },
    update: {
      name: "Bendahara PC LTMNU Kota Tangerang",
      role: "BENDAHARA",
      isActive: true,
    },
    create: {
      name: "Bendahara PC LTMNU Kota Tangerang",
      email: "bendahara@ltmnukotatangerang.com",
      passwordHash: bendaharaHash,
      role: "BENDAHARA",
      isActive: true,
    },
  });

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
      updatedById: superAdmin.id,
    },
  });

  console.log(
    "Sprint 1 seed completed: SUPER_ADMIN, BENDAHARA, OrganizationProfile, and SiteSetting ready.",
  );
}

main()
  .catch((error: unknown) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
