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
  const officialVisionDoc = JSON.stringify({
    type: "doc",
    content: [
      {
        type: "blockquote",
        content: [
          {
            type: "paragraph",
            content: [
              {
                type: "text",
                marks: [{ type: "italic" }],
                text: "“Terwujudnya ekosistem masjid Nahdlatul Ulama yang tertata, makmur, terawat, mandiri, inklusif dan berdaya sebagai pusat peribadatan, dakwah, pendidikan, pemberdayaan umat dan peradaban masyarakat.”",
              },
            ],
          },
        ],
      },
    ],
  });

  const officialMissionDoc = JSON.stringify({
    type: "doc",
    content: [
      {
        type: "paragraph",
        content: [
          {
            type: "text",
            text: "Untuk mewujudkan visi tersebut, LTM NU Kota Tangerang menetapkan enam misi:",
          },
        ],
      },
      {
        type: "orderedList",
        content: [
          {
            type: "listItem",
            content: [
              {
                type: "paragraph",
                content: [
                  {
                    type: "text",
                    marks: [{ type: "bold" }],
                    text: "Memperkuat tata kelola kelembagaan dan administrasi masjid ",
                  },
                  {
                    type: "text",
                    text: "melalui pendataan, pemetaan, standardisasi, penguatan manajemen, serta digitalisasi pengelolaan masjid.",
                  },
                ],
              },
            ],
          },
          {
            type: "listItem",
            content: [
              {
                type: "paragraph",
                content: [
                  {
                    type: "text",
                    marks: [{ type: "bold" }],
                    text: "Mengembangkan dakwah, pendidikan, dan pembinaan keagamaan ",
                  },
                  {
                    type: "text",
                    text: "melalui penguatan kapasitas imam, khatib, guru ngaji, kader, remaja masjid, serta pengembangan kegiatan pendidikan dan literasi.",
                  },
                ],
              },
            ],
          },
          {
            type: "listItem",
            content: [
              {
                type: "paragraph",
                content: [
                  {
                    type: "text",
                    marks: [{ type: "bold" }],
                    text: "Meningkatkan kualitas sarana prasarana, kesehatan, dan lingkungan masjid ",
                  },
                  {
                    type: "text",
                    text: "agar tercipta masjid yang layak, bersih, sehat, aman, nyaman, dan ramah bagi jamaah.",
                  },
                ],
              },
            ],
          },
          {
            type: "listItem",
            content: [
              {
                type: "paragraph",
                content: [
                  {
                    type: "text",
                    marks: [{ type: "bold" }],
                    text: "Mendorong pemberdayaan jamaah, perempuan, dan kemandirian ekonomi masjid ",
                  },
                  {
                    type: "text",
                    text: "melalui pengembangan potensi masyarakat, keluarga, UMKM, dan unit usaha berbasis masjid.",
                  },
                ],
              },
            ],
          },
          {
            type: "listItem",
            content: [
              {
                type: "paragraph",
                content: [
                  {
                    type: "text",
                    marks: [{ type: "bold" }],
                    text: "Membangun kemitraan dan kolaborasi pengembangan masjid ",
                  },
                  {
                    type: "text",
                    text: "dengan struktur Nahdlatul Ulama, pemerintah, lembaga pendidikan, dunia usaha, komunitas, dan berbagai pemangku kepentingan.",
                  },
                ],
              },
            ],
          },
          {
            type: "listItem",
            content: [
              {
                type: "paragraph",
                content: [
                  {
                    type: "text",
                    marks: [{ type: "bold" }],
                    text: "Mewujudkan organisasi yang akuntabel, adaptif, dan berkelanjutan ",
                  },
                  {
                    type: "text",
                    text: "melalui penguatan tata kerja, pengelolaan sumber daya, monitoring, evaluasi, serta pengembangan inovasi kelembagaan.",
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  });

  const officialStrategicGoalsDoc = JSON.stringify({
    type: "doc",
    content: [
      {
        type: "paragraph",
        content: [
          {
            type: "text",
            text: "Pelaksanaan Misi tersebut diarahkan untuk mencapai 8 tujuan strategis:",
          },
        ],
      },
      {
        type: "orderedList",
        content: [
          "Terwujudnya kelembagaan LTMNU yang tertata dan terkoordinasi.",
          "Terbangunnya sistem pendataan, pemetaan, dan administrasi masjid yang akurat.",
          "Meningkatnya kapasitas takmir dan profesionalisme pengelolaan masjid.",
          "Berkembangnya dakwah, pendidikan, kaderisasi, dan moderasi beragama di lingkungan masjid.",
          "Meningkatnya kualitas infrastruktur, kebersihan, kesehatan, dan keamanan masjid.",
          "Menguatnya pemberdayaan jamaah, perempuan, keluarga, dan ekonomi berbasis masjid.",
          "Terbangunnya jejaring kemitraan dan kolaborasi lintas sektor.",
          "Terwujudnya program pembinaan masjid yang terukur, terdokumentasi, dan berkelanjutan.",
        ].map((goal) => ({
          type: "listItem",
          content: [
            {
              type: "paragraph",
              content: [{ type: "text", text: goal }],
            },
          ],
        })),
      },
    ],
  });

  await prisma.organizationProfile.upsert({
    where: { id: "default" },
    update: {
      vision: officialVisionDoc,
      missionJson: [officialMissionDoc],
      strategicGoalsJson: [officialStrategicGoalsDoc],
      secretariatAddress:
        "Jl. Irigasi Sipon, Kel. Cipondoh, Kec. Cipondoh, Kota Tangerang",
      phone: "0852 1869 8609",
      whatsappNumber: "6285218698609",
    },
    create: {
      id: "default",
      name: "PC LTMNU Kota Tangerang",
      tagline:
        "Lembaga Takmir Masjid Nahdlatul Ulama Kota Tangerang — Memakmurkan Masjid, Menyejahterakan Umat",
      vision: officialVisionDoc,
      missionJson: [officialMissionDoc],
      strategicGoalsJson: [officialStrategicGoalsDoc],
      skNumber: "SK PCNU Kota Tangerang No. 014/PC.LTMNU/A.II/01/2025",
      skIssuedAt: new Date("2025-01-15T00:00:00.000Z"),
      secretariatAddress:
        "Jl. Irigasi Sipon, Kel. Cipondoh, Kec. Cipondoh, Kota Tangerang",
      mapsExternalUrl: "https://maps.google.com/?q=PCNU+Kota+Tangerang",
      email: "sekretariat@ltmnukotatangerang.com",
      phone: "0852 1869 8609",
      whatsappNumber: "6285218698609",
    },
  });

  await prisma.siteSetting.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      siteName: "LTMNU Kota Tangerang",
      whatsappNumber: "6285218698609",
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

  await prisma.takmirDigitalSection.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      title: "TakmirDigital",
      tagline: "Satu Platform, Terintegrasi untuk Kemajuan Masjid.",
      description:
        "Sudah saatnya pengelolaan masjid didukung oleh sistem informasi yang tertib, akurat, dan terintegrasi. TakmirDigital hadir sebagai ikhtiar transformasi digital untuk membantu pendataan, pemetaan, administrasi, pengelolaan program, hingga monitoring pengembangan masjid. Bukan sekadar mendata masjid, tetapi menjadikan data sebagai dasar pembinaan, pengambilan keputusan, dan pemberdayaan umat.",
      badgeTitle: "TakmirDigital",
      badgeSubtitle: "Platform Digital Pendataan Masjid",
      ctaLabel: "ISI DATA MASJID",
      ctaHref: "https://takmirdigital.ltmnukotatangerang.com",
      imageUrl: null,
      imageAlt:
        "Ilustrasi dashboard platform TakmirDigital LTMNU Kota Tangerang",
      isPublished: true,
    },
  });

  const heroSeeds = [
    {
      id: "hero-slide-1",
      title: "Penguatan Ekosistem Masjid NU di 13 Kecamatan Kota Tangerang",
      subtitle:
        "Sinergi PC LTMNU bersama pengurus takmir dalam pendataan, pemetaan, standardisasi Idarah, Imarah, dan Riayah untuk memakmurkan masjid secara berkelanjutan.",
      imageUrl: "/images/hero-masjid-illustration.jpg",
      imageAlt: "Ilustrasi arsitektur masjid modern LTMNU Kota Tangerang",
      ctaLabel: "Lihat Program Prioritas",
      ctaHref: "/program/kegiatan",
      sortOrder: 1,
      isActive: true,
    },
    {
      id: "hero-slide-2",
      title: "Gerebek Masjid: Gerakan Bersih & Sehat 100 Masjid",
      subtitle:
        "Kolaborasi takmir, relawan, dan jamaah dalam revitalisasi sanitasi, tempat wudhu ramah lansia, serta perawatan halaman masjid agar ibadah semakin nyaman.",
      imageUrl: "/images/hero-gerebek-masjid.jpg",
      imageAlt: "Ilustrasi relawan membersihkan halaman masjid bersama",
      ctaLabel: "Cek Agenda Lapangan",
      ctaHref: "/program/kegiatan",
      sortOrder: 2,
      isActive: true,
    },
    {
      id: "hero-slide-3",
      title: "Transparansi Crowdfunding & Keuangan Kemakmuran Masjid",
      subtitle:
        "Salurkan infaq pembangunan sarana ibadah dan kafalah marbot melalui sistem pencatatan terverifikasi yang dapat dipantau jamaah secara terbuka.",
      imageUrl: "/images/hero-crowdfunding-digital.jpg",
      imageAlt: "Ilustrasi transparansi keuangan digital dan filantropi masjid",
      ctaLabel: "Jelajahi Crowdfunding",
      ctaHref: "/program/crowdfunding",
      sortOrder: 3,
      isActive: true,
    },
  ] as const;

  for (const slide of heroSeeds) {
    await prisma.heroSlide.upsert({
      where: { id: slide.id },
      update: {},
      create: slide,
    });
  }

  console.info(
    "Unified seed completed: Master Wilayah, OrganizationProfile, SiteSetting, OrganizationTimeline, TakmirDigitalSection, and 3 HeroSlides ready (SSO Auth delegated to Takmir Digital).",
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
