import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { createInterface } from "node:readline/promises";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { Prisma, PrismaClient } from "../../src/generated/prisma/client";

try {
  process.loadEnvFile();
} catch {
  // Ignore when .env is absent
}

type RowRecord = Record<string, unknown>;

interface BackupPayload {
  readonly version: number;
  readonly exportedAt: string;
  readonly data: Record<string, RowRecord[] | undefined>;
}

function getArgValue(args: readonly string[], prefix: string): string | null {
  const match = args.find((arg) => arg.startsWith(`${prefix}=`));
  return match ? match.slice(prefix.length + 1).trim() : null;
}

function createPrismaClient(): { prisma: PrismaClient; pool: Pool } {
  const urlOverride = getArgValue(process.argv.slice(2), "--url");
  const connectionString =
    urlOverride ?? process.env.DIRECT_URL ?? process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL atau DIRECT_URL belum diatur.");
  }
  const pool = new Pool({ connectionString });
  const adapter = new PrismaPg(pool);
  return { prisma: new PrismaClient({ adapter }), pool };
}

function toNullableJson(
  value: unknown,
): Prisma.NullableJsonNullValueInput | Prisma.InputJsonValue {
  if (value === null || value === undefined) {
    return Prisma.JsonNull;
  }
  return value as Prisma.InputJsonValue;
}

function toJson(value: unknown): Prisma.InputJsonValue {
  return (value ?? {}) as Prisma.InputJsonValue;
}

async function resolveRestoreOptions(): Promise<{
  readonly filePath: string;
  readonly isClean: boolean;
}> {
  const args = process.argv.slice(2);
  const cliClean = args.includes("--clean");
  const useLatest = args.includes("--latest");
  const cliFile = args.find((arg) => !arg.startsWith("--"));

  if (cliFile) {
    return {
      filePath: path.resolve(process.cwd(), cliFile),
      isClean: cliClean,
    };
  }

  const backupDir = path.resolve(process.cwd(), "backups");
  let entries: string[] = [];

  try {
    entries = await readdir(backupDir);
  } catch {
    throw new Error(
      "Folder backups/ belum ditemukan. Jalankan `npm run db:backup` terlebih dahulu.",
    );
  }

  const jsonFiles = entries.filter((name) => name.endsWith(".json"));
  if (jsonFiles.length === 0) {
    throw new Error(
      "Tidak ada file backup (.json) di folder backups/. Jalankan `npm run db:backup` terlebih dahulu.",
    );
  }

  const withStats = await Promise.all(
    jsonFiles.map(async (name) => {
      const fullPath = path.join(backupDir, name);
      const info = await stat(fullPath);
      return { name, fullPath, mtimeMs: info.mtimeMs };
    }),
  );

  withStats.sort((a, b) => b.mtimeMs - a.mtimeMs);
  const recentFiles = withStats.slice(0, 10);

  if (useLatest && recentFiles[0]) {
    return {
      filePath: recentFiles[0].fullPath,
      isClean: cliClean,
    };
  }

  console.info("\nDaftar file backup JSON tersedia:");
  recentFiles.forEach((file, idx) => {
    const tag = idx === 0 ? " (terbaru)" : "";
    console.info(`  [${idx + 1}] ${file.name}${tag}`);
  });

  const rl = createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  try {
    const pickAnswer = await rl.question("\nPilih nomor file backup [1]: ");
    const trimmedPick = pickAnswer.trim();
    const selectedIndex =
      trimmedPick.length > 0 ? Number.parseInt(trimmedPick, 10) - 1 : 0;

    if (
      Number.isNaN(selectedIndex) ||
      selectedIndex < 0 ||
      selectedIndex >= recentFiles.length
    ) {
      throw new Error("Nomor pilihan file backup tidak valid.");
    }

    const selectedFile = recentFiles[selectedIndex];
    if (!selectedFile) {
      throw new Error("File backup tidak ditemukan.");
    }

    let isClean = cliClean;
    if (!cliClean) {
      const cleanAnswer = await rl.question(
        "Hapus seluruh data lama sebelum restore (--clean)? (y/N) [N]: ",
      );
      const normalized = cleanAnswer.trim().toLowerCase();
      isClean = normalized === "y" || normalized === "yes";
    }

    return {
      filePath: selectedFile.fullPath,
      isClean,
    };
  } finally {
    rl.close();
  }
}

async function restoreDatabase(): Promise<void> {
  const { filePath, isClean } = await resolveRestoreOptions();
  const rawContent = await readFile(filePath, "utf8");
  const payload = JSON.parse(rawContent) as BackupPayload;
  const { data } = payload;

  const { prisma, pool } = createPrismaClient();

  try {
    const tableRows = await prisma.$queryRaw<Array<{ table_name: string }>>`
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = current_schema()
        AND table_type = 'BASE TABLE'
    `;
    const existingTables = new Set(tableRows.map((row) => row.table_name));
    const skippedTables = new Set<string>();

    const hasTable = (tableName: string): boolean => {
      if (existingTables.has(tableName)) {
        return true;
      }
      skippedTables.add(tableName);
      return false;
    };

    const insertMany = async (
      tableName: string,
      key: string,
      fn: (rows: RowRecord[]) => Promise<unknown>,
    ) => {
      const rows = data[key];
      if (rows && rows.length > 0 && hasTable(tableName)) {
        await fn(rows);
      }
    };

    await prisma.$transaction(
      async (tx) => {
        if (isClean) {
          console.info(
            "[db:restore] Mode --clean aktif: menghapus data lama...",
          );
          if (hasTable("AuditLog")) await tx.auditLog.deleteMany();
          if (hasTable("PrivateDocument"))
            await tx.privateDocument.deleteMany();
          if (hasTable("GoodsClaim")) await tx.goodsClaim.deleteMany();
          if (hasTable("CampaignItem")) await tx.campaignItem.deleteMany();
          if (hasTable("Donation")) await tx.donation.deleteMany();
          if (hasTable("FinancialTransaction"))
            await tx.financialTransaction.deleteMany();
          if (hasTable("Campaign")) await tx.campaign.deleteMany();
          if (hasTable("CrowdfundingCampaign"))
            await tx.crowdfundingCampaign.deleteMany();
          if (hasTable("FinanceLedger")) await tx.financeLedger.deleteMany();
          if (hasTable("ZiswafRecord")) await tx.ziswafRecord.deleteMany();
          if (hasTable("QurbanParticipant"))
            await tx.qurbanParticipant.deleteMany();
          if (hasTable("MasjidAsset")) await tx.masjidAsset.deleteMany();
          if (hasTable("OfficerSchedule"))
            await tx.officerSchedule.deleteMany();
          if (hasTable("FacilityBooking"))
            await tx.facilityBooking.deleteMany();
          if (hasTable("TenantSubscription"))
            await tx.tenantSubscription.deleteMany();
          if (hasTable("ContactSubmission"))
            await tx.contactSubmission.deleteMany();
          if (hasTable("GalleryItem")) await tx.galleryItem.deleteMany();
          if (hasTable("Post")) await tx.post.deleteMany();
          if (hasTable("Article")) await tx.article.deleteMany();
          if (hasTable("CmsContentRevision"))
            await tx.cmsContentRevision.deleteMany();
          if (hasTable("CmsLead")) await tx.cmsLead.deleteMany();
          if (hasTable("CmsSection")) await tx.cmsSection.deleteMany();
          if (hasTable("CmsPage")) await tx.cmsPage.deleteMany();
          if (hasTable("CmsMedia")) await tx.cmsMedia.deleteMany();
          if (hasTable("CmsSiteSetting")) await tx.cmsSiteSetting.deleteMany();
          if (hasTable("TakmirDigitalSection"))
            await tx.takmirDigitalSection.deleteMany();
          if (hasTable("SiteSetting")) await tx.siteSetting.deleteMany();
          if (hasTable("ActivitySchedule"))
            await tx.activitySchedule.deleteMany();
          if (hasTable("PriorityProgram"))
            await tx.priorityProgram.deleteMany();
          if (hasTable("OrganizationTimeline"))
            await tx.organizationTimeline.deleteMany();
          if (hasTable("BoardMember")) await tx.boardMember.deleteMany();
          if (hasTable("OrganizationProfile"))
            await tx.organizationProfile.deleteMany();
          if (hasTable("HeroSlide")) await tx.heroSlide.deleteMany();
          if (hasTable("User")) await tx.user.deleteMany();
          if (hasTable("MasjidDirectory"))
            await tx.masjidDirectory.deleteMany();
          if (hasTable("IndicatorMaster"))
            await tx.indicatorMaster.deleteMany();
          if (hasTable("FacilityMaster")) await tx.facilityMaster.deleteMany();
          if (hasTable("Village")) await tx.village.deleteMany();
          if (hasTable("District")) await tx.district.deleteMany();
        }

        await insertMany("District", "districts", (rows) =>
          tx.district.createMany({
            data: rows as unknown as Prisma.DistrictCreateManyInput[],
            skipDuplicates: true,
          }),
        );
        await insertMany("Village", "villages", (rows) =>
          tx.village.createMany({
            data: rows as unknown as Prisma.VillageCreateManyInput[],
            skipDuplicates: true,
          }),
        );
        await insertMany("FacilityMaster", "facilityMasters", (rows) =>
          tx.facilityMaster.createMany({
            data: rows as unknown as Prisma.FacilityMasterCreateManyInput[],
            skipDuplicates: true,
          }),
        );
        await insertMany("IndicatorMaster", "indicatorMasters", (rows) =>
          tx.indicatorMaster.createMany({
            data: rows as unknown as Prisma.IndicatorMasterCreateManyInput[],
            skipDuplicates: true,
          }),
        );
        await insertMany("MasjidDirectory", "masjidDirectories", (rows) =>
          tx.masjidDirectory.createMany({
            data: rows as unknown as Prisma.MasjidDirectoryCreateManyInput[],
            skipDuplicates: true,
          }),
        );
        await insertMany("User", "users", (rows) =>
          tx.user.createMany({
            data: rows as unknown as Prisma.UserCreateManyInput[],
            skipDuplicates: true,
          }),
        );
        await insertMany("HeroSlide", "heroSlides", (rows) =>
          tx.heroSlide.createMany({
            data: rows as unknown as Prisma.HeroSlideCreateManyInput[],
            skipDuplicates: true,
          }),
        );
        await insertMany(
          "OrganizationProfile",
          "organizationProfiles",
          (rows) =>
            tx.organizationProfile.createMany({
              data: rows.map((row) => ({
                ...(row as unknown as Prisma.OrganizationProfileCreateManyInput),
                missionJson: toJson(row.missionJson),
                strategicGoalsJson: toNullableJson(row.strategicGoalsJson),
              })),
              skipDuplicates: true,
            }),
        );
        await insertMany("BoardMember", "boardMembers", (rows) =>
          tx.boardMember.createMany({
            data: rows as unknown as Prisma.BoardMemberCreateManyInput[],
            skipDuplicates: true,
          }),
        );
        await insertMany(
          "OrganizationTimeline",
          "organizationTimelines",
          (rows) =>
            tx.organizationTimeline.createMany({
              data: rows as unknown as Prisma.OrganizationTimelineCreateManyInput[],
              skipDuplicates: true,
            }),
        );
        await insertMany("PriorityProgram", "priorityPrograms", (rows) =>
          tx.priorityProgram.createMany({
            data: rows.map((row) => ({
              ...(row as unknown as Prisma.PriorityProgramCreateManyInput),
              descriptionJson: toNullableJson(row.descriptionJson),
            })),
            skipDuplicates: true,
          }),
        );
        await insertMany("ActivitySchedule", "activitySchedules", (rows) =>
          tx.activitySchedule.createMany({
            data: rows as unknown as Prisma.ActivityScheduleCreateManyInput[],
            skipDuplicates: true,
          }),
        );
        await insertMany("SiteSetting", "siteSettings", (rows) =>
          tx.siteSetting.createMany({
            data: rows.map((row) => ({
              ...(row as unknown as Prisma.SiteSettingCreateManyInput),
              socialLinksJson: toJson(row.socialLinksJson),
            })),
            skipDuplicates: true,
          }),
        );
        await insertMany(
          "TakmirDigitalSection",
          "takmirDigitalSections",
          (rows) =>
            tx.takmirDigitalSection.createMany({
              data: rows as unknown as Prisma.TakmirDigitalSectionCreateManyInput[],
              skipDuplicates: true,
            }),
        );
        await insertMany("CmsPage", "cmsPages", (rows) =>
          tx.cmsPage.createMany({
            data: rows as unknown as Prisma.CmsPageCreateManyInput[],
            skipDuplicates: true,
          }),
        );
        await insertMany("CmsSection", "cmsSections", (rows) =>
          tx.cmsSection.createMany({
            data: rows.map((row) => ({
              ...(row as unknown as Prisma.CmsSectionCreateManyInput),
              contentJson: toJson(row.contentJson),
            })),
            skipDuplicates: true,
          }),
        );
        await insertMany("CmsMedia", "cmsMedia", (rows) =>
          tx.cmsMedia.createMany({
            data: rows as unknown as Prisma.CmsMediaCreateManyInput[],
            skipDuplicates: true,
          }),
        );
        await insertMany("CmsContentRevision", "cmsContentRevisions", (rows) =>
          tx.cmsContentRevision.createMany({
            data: rows.map((row) => ({
              ...(row as unknown as Prisma.CmsContentRevisionCreateManyInput),
              snapshotJson: toJson(row.snapshotJson),
            })),
            skipDuplicates: true,
          }),
        );
        await insertMany("CmsLead", "cmsLeads", (rows) =>
          tx.cmsLead.createMany({
            data: rows as unknown as Prisma.CmsLeadCreateManyInput[],
            skipDuplicates: true,
          }),
        );
        await insertMany("CmsSiteSetting", "cmsSiteSettings", (rows) =>
          tx.cmsSiteSetting.createMany({
            data: rows.map((row) => ({
              ...(row as unknown as Prisma.CmsSiteSettingCreateManyInput),
              valueJson: toJson(row.valueJson),
            })),
            skipDuplicates: true,
          }),
        );
        await insertMany("Article", "articles", (rows) =>
          tx.article.createMany({
            data: rows as unknown as Prisma.ArticleCreateManyInput[],
            skipDuplicates: true,
          }),
        );
        await insertMany("Post", "posts", (rows) =>
          tx.post.createMany({
            data: rows.map((row) => ({
              ...(row as unknown as Prisma.PostCreateManyInput),
              contentJson: toJson(row.contentJson),
            })),
            skipDuplicates: true,
          }),
        );
        await insertMany("GalleryItem", "galleryItems", (rows) =>
          tx.galleryItem.createMany({
            data: rows as unknown as Prisma.GalleryItemCreateManyInput[],
            skipDuplicates: true,
          }),
        );
        await insertMany("ContactSubmission", "contactSubmissions", (rows) =>
          tx.contactSubmission.createMany({
            data: rows as unknown as Prisma.ContactSubmissionCreateManyInput[],
            skipDuplicates: true,
          }),
        );
        await insertMany(
          "CrowdfundingCampaign",
          "crowdfundingCampaigns",
          (rows) =>
            tx.crowdfundingCampaign.createMany({
              data: rows.map((row) => ({
                ...(row as unknown as Prisma.CrowdfundingCampaignCreateManyInput),
                descriptionJson: toNullableJson(row.descriptionJson),
              })),
              skipDuplicates: true,
            }),
        );
        await insertMany("Campaign", "campaigns", (rows) =>
          tx.campaign.createMany({
            data: rows as unknown as Prisma.CampaignCreateManyInput[],
            skipDuplicates: true,
          }),
        );
        await insertMany("CampaignItem", "campaignItems", (rows) =>
          tx.campaignItem.createMany({
            data: rows as unknown as Prisma.CampaignItemCreateManyInput[],
            skipDuplicates: true,
          }),
        );
        await insertMany("GoodsClaim", "goodsClaims", (rows) =>
          tx.goodsClaim.createMany({
            data: rows as unknown as Prisma.GoodsClaimCreateManyInput[],
            skipDuplicates: true,
          }),
        );
        await insertMany(
          "FinancialTransaction",
          "financialTransactions",
          (rows) =>
            tx.financialTransaction.createMany({
              data: rows as unknown as Prisma.FinancialTransactionCreateManyInput[],
              skipDuplicates: true,
            }),
        );
        await insertMany("Donation", "donations", (rows) =>
          tx.donation.createMany({
            data: rows as unknown as Prisma.DonationCreateManyInput[],
            skipDuplicates: true,
          }),
        );
        await insertMany("FinanceLedger", "financeLedgers", (rows) =>
          tx.financeLedger.createMany({
            data: rows as unknown as Prisma.FinanceLedgerCreateManyInput[],
            skipDuplicates: true,
          }),
        );
        await insertMany("ZiswafRecord", "ziswafRecords", (rows) =>
          tx.ziswafRecord.createMany({
            data: rows as unknown as Prisma.ZiswafRecordCreateManyInput[],
            skipDuplicates: true,
          }),
        );
        await insertMany("QurbanParticipant", "qurbanParticipants", (rows) =>
          tx.qurbanParticipant.createMany({
            data: rows as unknown as Prisma.QurbanParticipantCreateManyInput[],
            skipDuplicates: true,
          }),
        );
        await insertMany("MasjidAsset", "masjidAssets", (rows) =>
          tx.masjidAsset.createMany({
            data: rows as unknown as Prisma.MasjidAssetCreateManyInput[],
            skipDuplicates: true,
          }),
        );
        await insertMany("OfficerSchedule", "officerSchedules", (rows) =>
          tx.officerSchedule.createMany({
            data: rows as unknown as Prisma.OfficerScheduleCreateManyInput[],
            skipDuplicates: true,
          }),
        );
        await insertMany("FacilityBooking", "facilityBookings", (rows) =>
          tx.facilityBooking.createMany({
            data: rows as unknown as Prisma.FacilityBookingCreateManyInput[],
            skipDuplicates: true,
          }),
        );
        await insertMany("TenantSubscription", "tenantSubscriptions", (rows) =>
          tx.tenantSubscription.createMany({
            data: rows as unknown as Prisma.TenantSubscriptionCreateManyInput[],
            skipDuplicates: true,
          }),
        );
        await insertMany("PrivateDocument", "privateDocuments", (rows) =>
          tx.privateDocument.createMany({
            data: rows as unknown as Prisma.PrivateDocumentCreateManyInput[],
            skipDuplicates: true,
          }),
        );
        await insertMany("AuditLog", "auditLogs", (rows) =>
          tx.auditLog.createMany({
            data: rows.map((row) => ({
              ...(row as unknown as Prisma.AuditLogCreateManyInput),
              beforeSnapshot: toNullableJson(row.beforeSnapshot),
              afterSnapshot: toNullableJson(row.afterSnapshot),
              metadata: toNullableJson(row.metadata),
            })),
            skipDuplicates: true,
          }),
        );
      },
      { timeout: 60_000 },
    );

    if (skippedTables.size > 0) {
      console.warn(
        `[db:restore] Tabel berikut belum ada di database sehingga dilewati: ${Array.from(skippedTables).join(", ")}`,
      );
    }

    console.info(
      `\n[db:restore] Restore selesai dari: ${path.basename(filePath)} (${payload.exportedAt}).`,
    );
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

restoreDatabase().catch((error: unknown) => {
  console.error("[db:restore] Gagal melakukan restore:", error);
  process.exitCode = 1;
});
