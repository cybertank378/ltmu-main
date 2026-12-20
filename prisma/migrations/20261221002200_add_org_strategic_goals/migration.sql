-- AlterTable
ALTER TABLE "OrganizationProfile"
ADD COLUMN IF NOT EXISTS "strategicGoalsJson" JSONB;
