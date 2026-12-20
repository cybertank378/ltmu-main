-- AlterTable
ALTER TABLE "ActivitySchedule"
ADD COLUMN IF NOT EXISTS "coverImageUrl" TEXT,
ADD COLUMN IF NOT EXISTS "coverImageAlt" TEXT;
