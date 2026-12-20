-- CreateEnum
CREATE TYPE "ArticleStatus" AS ENUM ('DRAFT', 'REVIEW', 'PUBLISHED');

-- CreateEnum
CREATE TYPE "MosqueType" AS ENUM ('MASJID', 'MUSHOLA');

-- CreateEnum
CREATE TYPE "DocumentAccessPolicy" AS ENUM ('OWNER_ONLY', 'MASJID_SCOPE', 'ADMIN_ONLY', 'AUTHENTICATED');

-- CreateEnum
CREATE TYPE "CampaignType" AS ENUM ('MONEY', 'GOODS_OFFER', 'GOODS_REQUEST');

-- CreateEnum
CREATE TYPE "CampaignStatus" AS ENUM ('DRAFT', 'ACTIVE', 'COMPLETED', 'CLOSED');

-- CreateEnum
CREATE TYPE "GoodsCondition" AS ENUM ('NEW', 'LIKE_NEW', 'GOOD', 'FAIR');

-- CreateEnum
CREATE TYPE "GoodsClaimStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'HANDED_OVER');

-- CreateEnum
CREATE TYPE "DonationPaymentStatus" AS ENUM ('PENDING', 'PAID', 'FAILED', 'EXPIRED');

-- CreateEnum
CREATE TYPE "SubscriptionTier" AS ENUM ('BASIC', 'PREMIUM', 'PRO');

-- CreateEnum
CREATE TYPE "SubscriptionStatus" AS ENUM ('ACTIVE', 'EXPIRED', 'SUSPENDED');

-- CreateEnum
CREATE TYPE "WalletType" AS ENUM ('OPERASIONAL', 'PEMBANGUNAN', 'YATIM', 'SOSIAL');

-- CreateEnum
CREATE TYPE "LedgerEntryType" AS ENUM ('IN', 'OUT');

-- CreateEnum
CREATE TYPE "ZiswafType" AS ENUM ('ZAKAT_FITRAH', 'ZAKAT_MAL', 'INFAK', 'SEDEKAH', 'WAKAF');

-- CreateEnum
CREATE TYPE "QurbanAnimalType" AS ENUM ('SAPI_PATUNGAN', 'KAMBING', 'DOMBA');

-- CreateEnum
CREATE TYPE "QurbanStatus" AS ENUM ('REGISTERED', 'SLAUGHTERED', 'DISTRIBUTED');

-- CreateEnum
CREATE TYPE "OfficerRole" AS ENUM ('IMAM', 'KHATIB', 'MUADZIN', 'KAJIAN');

-- CreateEnum
CREATE TYPE "BookingStatus" AS ENUM ('PENDING', 'CONFIRMED', 'CANCELLED');

-- CreateTable
CREATE TABLE "TenantSubscription" (
    "id" TEXT NOT NULL,
    "masjidId" TEXT NOT NULL,
    "subdomainSlug" TEXT NOT NULL,
    "customDomain" TEXT,
    "tier" "SubscriptionTier" NOT NULL DEFAULT 'BASIC',
    "status" "SubscriptionStatus" NOT NULL DEFAULT 'ACTIVE',
    "expiredAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TenantSubscription_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FinanceLedger" (
    "id" TEXT NOT NULL,
    "masjidId" TEXT NOT NULL,
    "walletType" "WalletType" NOT NULL,
    "type" "LedgerEntryType" NOT NULL,
    "amount" DECIMAL(18,2) NOT NULL,
    "category" TEXT NOT NULL,
    "description" TEXT,
    "proofDocId" TEXT,
    "qrisPaymentRef" TEXT,
    "recordedByUserId" TEXT NOT NULL,
    "transactionDate" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FinanceLedger_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ZiswafRecord" (
    "id" TEXT NOT NULL,
    "masjidId" TEXT NOT NULL,
    "ziswafType" "ZiswafType" NOT NULL,
    "muzakkiName" TEXT NOT NULL,
    "amountMoney" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "amountRiceKg" DECIMAL(8,2) NOT NULL DEFAULT 0,
    "receiptCode" TEXT NOT NULL,
    "mustahikRtRw" TEXT,
    "distributedTo" TEXT,
    "recordedById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ZiswafRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QurbanParticipant" (
    "id" TEXT NOT NULL,
    "masjidId" TEXT NOT NULL,
    "yearHijri" INTEGER NOT NULL,
    "animalType" "QurbanAnimalType" NOT NULL,
    "groupCode" TEXT NOT NULL,
    "participantName" TEXT NOT NULL,
    "status" "QurbanStatus" NOT NULL DEFAULT 'REGISTERED',
    "couponQrHash" TEXT NOT NULL,
    "redeemedAt" TIMESTAMP(3),
    "redeemedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "QurbanParticipant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MasjidAsset" (
    "id" TEXT NOT NULL,
    "masjidId" TEXT NOT NULL,
    "assetCode" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "condition" "GoodsCondition" NOT NULL DEFAULT 'GOOD',
    "qty" INTEGER NOT NULL,
    "unit" TEXT NOT NULL DEFAULT 'unit',
    "qrCodeHash" TEXT NOT NULL,
    "isPublishedToHibah" BOOLEAN NOT NULL DEFAULT false,
    "linkedCampaignId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MasjidAsset_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OfficerSchedule" (
    "id" TEXT NOT NULL,
    "masjidId" TEXT NOT NULL,
    "role" "OfficerRole" NOT NULL,
    "officerName" TEXT NOT NULL,
    "whatsappNumber" TEXT NOT NULL,
    "scheduleDate" TIMESTAMP(3) NOT NULL,
    "reminderH2Sent" BOOLEAN NOT NULL DEFAULT false,
    "reminderH1Sent" BOOLEAN NOT NULL DEFAULT false,
    "reminderSentAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OfficerSchedule_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FacilityBooking" (
    "id" TEXT NOT NULL,
    "masjidId" TEXT NOT NULL,
    "facilityName" TEXT NOT NULL,
    "bookerName" TEXT NOT NULL,
    "startTime" TIMESTAMP(3) NOT NULL,
    "endTime" TIMESTAMP(3) NOT NULL,
    "infaqAmount" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "ledgerId" TEXT,
    "status" "BookingStatus" NOT NULL DEFAULT 'CONFIRMED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FacilityBooking_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Campaign" (
    "id" TEXT NOT NULL,
    "type" "CampaignType" NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "creatorUserId" TEXT NOT NULL,
    "masjidId" TEXT NOT NULL,
    "targetAmount" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "collectedAmount" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "status" "CampaignStatus" NOT NULL DEFAULT 'ACTIVE',
    "version" INTEGER NOT NULL DEFAULT 1,
    "deletedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Campaign_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CampaignItem" (
    "id" TEXT NOT NULL,
    "campaignId" TEXT NOT NULL,
    "itemName" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "condition" "GoodsCondition" NOT NULL DEFAULT 'GOOD',
    "qtyTotal" INTEGER NOT NULL,
    "qtyAvailable" INTEGER NOT NULL,
    "unit" TEXT NOT NULL,
    "documentId" TEXT,
    "sourceAssetId" TEXT,
    "version" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CampaignItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GoodsClaim" (
    "id" TEXT NOT NULL,
    "campaignItemId" TEXT NOT NULL,
    "requesterUserId" TEXT NOT NULL,
    "requesterMasjidId" TEXT NOT NULL,
    "qtyRequested" INTEGER NOT NULL,
    "notes" TEXT,
    "status" "GoodsClaimStatus" NOT NULL DEFAULT 'PENDING',
    "handoverDocumentId" TEXT,
    "reviewedByUserId" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "handedOverAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GoodsClaim_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Donation" (
    "id" TEXT NOT NULL,
    "campaignId" TEXT NOT NULL,
    "donorUserId" TEXT,
    "donorName" TEXT NOT NULL,
    "amount" DECIMAL(18,2) NOT NULL,
    "paymentStatus" "DonationPaymentStatus" NOT NULL DEFAULT 'PENDING',
    "paymentRef" TEXT NOT NULL,
    "paidAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Donation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PrivateDocument" (
    "id" TEXT NOT NULL,
    "storagePath" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "ownerUserId" TEXT NOT NULL,
    "masjidId" TEXT,
    "accessPolicy" "DocumentAccessPolicy" NOT NULL DEFAULT 'MASJID_SCOPE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PrivateDocument_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL,
    "actorUserId" TEXT,
    "masjidId" TEXT,
    "action" TEXT NOT NULL,
    "resource" TEXT NOT NULL,
    "resourceId" TEXT,
    "ipAddress" TEXT,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Article" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "excerpt" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "coverImage" TEXT,
    "status" "ArticleStatus" NOT NULL DEFAULT 'DRAFT',
    "authorUserId" TEXT NOT NULL,
    "publishedAt" TIMESTAMP(3),
    "deletedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Article_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "District" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "District_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Village" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "districtId" TEXT NOT NULL,

    CONSTRAINT "Village_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FacilityMaster" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL,

    CONSTRAINT "FacilityMaster_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "IndicatorMaster" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "dimension" TEXT NOT NULL,
    "weight" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "IndicatorMaster_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MasjidDirectory" (
    "id" TEXT NOT NULL,
    "externalMasjidId" TEXT,
    "name" TEXT NOT NULL,
    "type" "MosqueType" NOT NULL DEFAULT 'MASJID',
    "tipologi" TEXT,
    "address" TEXT NOT NULL,
    "districtId" TEXT NOT NULL,
    "villageId" TEXT NOT NULL,
    "capacity" INTEGER,
    "isPremium" BOOLEAN NOT NULL DEFAULT false,
    "subdomainSlug" TEXT,
    "deletedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MasjidDirectory_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "TenantSubscription_masjidId_key" ON "TenantSubscription"("masjidId");

-- CreateIndex
CREATE UNIQUE INDEX "TenantSubscription_subdomainSlug_key" ON "TenantSubscription"("subdomainSlug");

-- CreateIndex
CREATE UNIQUE INDEX "TenantSubscription_customDomain_key" ON "TenantSubscription"("customDomain");

-- CreateIndex
CREATE INDEX "TenantSubscription_subdomainSlug_status_idx" ON "TenantSubscription"("subdomainSlug", "status");

-- CreateIndex
CREATE INDEX "TenantSubscription_customDomain_status_idx" ON "TenantSubscription"("customDomain", "status");

-- CreateIndex
CREATE UNIQUE INDEX "FinanceLedger_qrisPaymentRef_key" ON "FinanceLedger"("qrisPaymentRef");

-- CreateIndex
CREATE INDEX "FinanceLedger_masjidId_walletType_transactionDate_idx" ON "FinanceLedger"("masjidId", "walletType", "transactionDate");

-- CreateIndex
CREATE INDEX "FinanceLedger_masjidId_transactionDate_idx" ON "FinanceLedger"("masjidId", "transactionDate");

-- CreateIndex
CREATE UNIQUE INDEX "ZiswafRecord_receiptCode_key" ON "ZiswafRecord"("receiptCode");

-- CreateIndex
CREATE INDEX "ZiswafRecord_masjidId_ziswafType_createdAt_idx" ON "ZiswafRecord"("masjidId", "ziswafType", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "QurbanParticipant_couponQrHash_key" ON "QurbanParticipant"("couponQrHash");

-- CreateIndex
CREATE INDEX "QurbanParticipant_masjidId_yearHijri_status_idx" ON "QurbanParticipant"("masjidId", "yearHijri", "status");

-- CreateIndex
CREATE UNIQUE INDEX "MasjidAsset_assetCode_key" ON "MasjidAsset"("assetCode");

-- CreateIndex
CREATE UNIQUE INDEX "MasjidAsset_qrCodeHash_key" ON "MasjidAsset"("qrCodeHash");

-- CreateIndex
CREATE INDEX "MasjidAsset_masjidId_isPublishedToHibah_idx" ON "MasjidAsset"("masjidId", "isPublishedToHibah");

-- CreateIndex
CREATE INDEX "OfficerSchedule_masjidId_scheduleDate_idx" ON "OfficerSchedule"("masjidId", "scheduleDate");

-- CreateIndex
CREATE UNIQUE INDEX "FacilityBooking_ledgerId_key" ON "FacilityBooking"("ledgerId");

-- CreateIndex
CREATE INDEX "FacilityBooking_masjidId_startTime_endTime_idx" ON "FacilityBooking"("masjidId", "startTime", "endTime");

-- CreateIndex
CREATE UNIQUE INDEX "Campaign_slug_key" ON "Campaign"("slug");

-- CreateIndex
CREATE INDEX "Campaign_type_status_deletedAt_idx" ON "Campaign"("type", "status", "deletedAt");

-- CreateIndex
CREATE INDEX "Campaign_masjidId_status_idx" ON "Campaign"("masjidId", "status");

-- CreateIndex
CREATE INDEX "CampaignItem_campaignId_idx" ON "CampaignItem"("campaignId");

-- CreateIndex
CREATE INDEX "CampaignItem_sourceAssetId_idx" ON "CampaignItem"("sourceAssetId");

-- CreateIndex
CREATE INDEX "GoodsClaim_campaignItemId_status_idx" ON "GoodsClaim"("campaignItemId", "status");

-- CreateIndex
CREATE INDEX "GoodsClaim_requesterMasjidId_status_idx" ON "GoodsClaim"("requesterMasjidId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "Donation_paymentRef_key" ON "Donation"("paymentRef");

-- CreateIndex
CREATE INDEX "Donation_campaignId_paymentStatus_idx" ON "Donation"("campaignId", "paymentStatus");

-- CreateIndex
CREATE UNIQUE INDEX "PrivateDocument_storagePath_key" ON "PrivateDocument"("storagePath");

-- CreateIndex
CREATE INDEX "PrivateDocument_ownerUserId_idx" ON "PrivateDocument"("ownerUserId");

-- CreateIndex
CREATE INDEX "PrivateDocument_masjidId_idx" ON "PrivateDocument"("masjidId");

-- CreateIndex
CREATE INDEX "AuditLog_actorUserId_createdAt_idx" ON "AuditLog"("actorUserId", "createdAt");

-- CreateIndex
CREATE INDEX "AuditLog_resource_resourceId_idx" ON "AuditLog"("resource", "resourceId");

-- CreateIndex
CREATE INDEX "AuditLog_masjidId_createdAt_idx" ON "AuditLog"("masjidId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "Article_slug_key" ON "Article"("slug");

-- CreateIndex
CREATE INDEX "Article_status_deletedAt_publishedAt_idx" ON "Article"("status", "deletedAt", "publishedAt");

-- CreateIndex
CREATE INDEX "Article_category_deletedAt_idx" ON "Article"("category", "deletedAt");

-- CreateIndex
CREATE INDEX "Article_authorUserId_idx" ON "Article"("authorUserId");

-- CreateIndex
CREATE UNIQUE INDEX "District_code_key" ON "District"("code");

-- CreateIndex
CREATE UNIQUE INDEX "District_name_key" ON "District"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Village_code_key" ON "Village"("code");

-- CreateIndex
CREATE INDEX "Village_districtId_idx" ON "Village"("districtId");

-- CreateIndex
CREATE UNIQUE INDEX "Village_districtId_name_key" ON "Village"("districtId", "name");

-- CreateIndex
CREATE UNIQUE INDEX "FacilityMaster_code_key" ON "FacilityMaster"("code");

-- CreateIndex
CREATE INDEX "FacilityMaster_category_idx" ON "FacilityMaster"("category");

-- CreateIndex
CREATE UNIQUE INDEX "IndicatorMaster_code_key" ON "IndicatorMaster"("code");

-- CreateIndex
CREATE INDEX "IndicatorMaster_dimension_idx" ON "IndicatorMaster"("dimension");

-- CreateIndex
CREATE UNIQUE INDEX "MasjidDirectory_externalMasjidId_key" ON "MasjidDirectory"("externalMasjidId");

-- CreateIndex
CREATE UNIQUE INDEX "MasjidDirectory_subdomainSlug_key" ON "MasjidDirectory"("subdomainSlug");

-- CreateIndex
CREATE INDEX "MasjidDirectory_districtId_villageId_deletedAt_idx" ON "MasjidDirectory"("districtId", "villageId", "deletedAt");

-- CreateIndex
CREATE INDEX "MasjidDirectory_type_deletedAt_idx" ON "MasjidDirectory"("type", "deletedAt");

-- AddForeignKey
ALTER TABLE "CampaignItem" ADD CONSTRAINT "CampaignItem_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "Campaign"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GoodsClaim" ADD CONSTRAINT "GoodsClaim_campaignItemId_fkey" FOREIGN KEY ("campaignItemId") REFERENCES "CampaignItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Donation" ADD CONSTRAINT "Donation_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "Campaign"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Village" ADD CONSTRAINT "Village_districtId_fkey" FOREIGN KEY ("districtId") REFERENCES "District"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MasjidDirectory" ADD CONSTRAINT "MasjidDirectory_districtId_fkey" FOREIGN KEY ("districtId") REFERENCES "District"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MasjidDirectory" ADD CONSTRAINT "MasjidDirectory_villageId_fkey" FOREIGN KEY ("villageId") REFERENCES "Village"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
