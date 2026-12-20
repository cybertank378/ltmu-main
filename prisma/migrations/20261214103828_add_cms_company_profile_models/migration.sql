-- CreateEnum
CREATE TYPE "CmsLocale" AS ENUM ('id', 'en');

-- CreateEnum
CREATE TYPE "CmsPublishStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'SCHEDULED');

-- CreateEnum
CREATE TYPE "CmsSectionType" AS ENUM ('HERO', 'ABOUT', 'SERVICES', 'PORTFOLIO', 'TESTIMONIALS', 'FAQ', 'LATEST_NEWS', 'CONTACT_LEAD');

-- CreateEnum
CREATE TYPE "CmsStorageProvider" AS ENUM ('S3', 'LOCAL');

-- CreateEnum
CREATE TYPE "CmsLeadStatus" AS ENUM ('NEW', 'CONTACTED', 'CLOSED');

-- CreateTable
CREATE TABLE "CmsPage" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "locale" "CmsLocale" NOT NULL DEFAULT 'id',
    "title" TEXT NOT NULL,
    "seoTitle" TEXT,
    "seoDescription" TEXT,
    "ogImageUrl" TEXT,
    "status" "CmsPublishStatus" NOT NULL DEFAULT 'DRAFT',
    "publishedAt" TIMESTAMP(3),
    "version" INTEGER NOT NULL DEFAULT 1,
    "authorUserId" TEXT NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CmsPage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CmsSection" (
    "id" TEXT NOT NULL,
    "pageId" TEXT NOT NULL,
    "sectionType" "CmsSectionType" NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "contentJson" JSONB NOT NULL,
    "isVisible" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CmsSection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CmsMedia" (
    "id" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "storageKey" TEXT NOT NULL,
    "publicUrl" TEXT NOT NULL,
    "storageProvider" "CmsStorageProvider" NOT NULL DEFAULT 'LOCAL',
    "mimeType" TEXT NOT NULL,
    "sizeBytes" INTEGER NOT NULL,
    "width" INTEGER,
    "height" INTEGER,
    "altTextId" TEXT NOT NULL DEFAULT '',
    "altTextEn" TEXT NOT NULL DEFAULT '',
    "uploadedById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CmsMedia_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CmsContentRevision" (
    "id" TEXT NOT NULL,
    "resourceType" TEXT NOT NULL,
    "resourceId" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "actorId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "beforeSnapshot" JSONB,
    "afterSnapshot" JSONB NOT NULL,
    "diffSummary" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CmsContentRevision_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CmsLead" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "organization" TEXT,
    "subject" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "locale" "CmsLocale" NOT NULL DEFAULT 'id',
    "status" "CmsLeadStatus" NOT NULL DEFAULT 'NEW',
    "ipAddress" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CmsLead_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CmsSiteSetting" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL DEFAULT 'default',
    "siteNameId" TEXT NOT NULL,
    "siteNameEn" TEXT NOT NULL,
    "logoUrl" TEXT,
    "faviconUrl" TEXT,
    "contactEmail" TEXT,
    "contactPhone" TEXT,
    "contactAddress" TEXT,
    "socialLinks" JSONB,
    "floatingWhatsappNumber" TEXT,
    "floatingWhatsappMessage" TEXT,
    "gaMeasurementId" TEXT,
    "gtmContainerId" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CmsSiteSetting_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CmsPage_locale_status_deletedAt_idx" ON "CmsPage"("locale", "status", "deletedAt");

-- CreateIndex
CREATE UNIQUE INDEX "CmsPage_slug_locale_key" ON "CmsPage"("slug", "locale");

-- CreateIndex
CREATE INDEX "CmsSection_pageId_sortOrder_idx" ON "CmsSection"("pageId", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "CmsMedia_storageKey_key" ON "CmsMedia"("storageKey");

-- CreateIndex
CREATE INDEX "CmsMedia_storageProvider_createdAt_idx" ON "CmsMedia"("storageProvider", "createdAt");

-- CreateIndex
CREATE INDEX "CmsContentRevision_resourceType_resourceId_version_idx" ON "CmsContentRevision"("resourceType", "resourceId", "version");

-- CreateIndex
CREATE INDEX "CmsLead_status_createdAt_idx" ON "CmsLead"("status", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "CmsSiteSetting_key_key" ON "CmsSiteSetting"("key");

-- AddForeignKey
ALTER TABLE "CmsSection" ADD CONSTRAINT "CmsSection_pageId_fkey" FOREIGN KEY ("pageId") REFERENCES "CmsPage"("id") ON DELETE CASCADE ON UPDATE CASCADE;
