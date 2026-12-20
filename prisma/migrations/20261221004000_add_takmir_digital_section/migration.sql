CREATE TABLE IF NOT EXISTS "TakmirDigitalSection" (
  "id" TEXT NOT NULL DEFAULT 'default',
  "title" TEXT NOT NULL DEFAULT 'TakmirDigital',
  "tagline" TEXT NOT NULL DEFAULT 'Satu Platform, Terintegrasi untuk Kemajuan Masjid.',
  "description" TEXT NOT NULL,
  "badgeTitle" TEXT NOT NULL DEFAULT 'TakmirDigital',
  "badgeSubtitle" TEXT NOT NULL DEFAULT 'Platform Digital Pendataan Masjid',
  "ctaLabel" TEXT NOT NULL DEFAULT 'ISI DATA MASJID',
  "ctaHref" TEXT NOT NULL DEFAULT 'https://takmirdigital.ltmnukotatangerang.com',
  "imageUrl" TEXT,
  "imageAlt" TEXT,
  "isPublished" BOOLEAN NOT NULL DEFAULT true,
  "updatedById" TEXT,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "TakmirDigitalSection_pkey" PRIMARY KEY ("id")
);
