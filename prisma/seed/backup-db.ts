import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { Prisma, PrismaClient } from "../../src/generated/prisma/client";

try {
  process.loadEnvFile();
} catch {
  // Ignore when .env is absent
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

function normalizeUserRole(raw: unknown): "SUPER_ADMIN" | "ADMIN_LTMNU" {
  if (raw === "SUPER_ADMIN" || raw === "SUPERADMIN") {
    return "SUPER_ADMIN";
  }
  return "ADMIN_LTMNU";
}

async function safeBackupUsers(prisma: PrismaClient): Promise<unknown[]> {
  try {
    const rows = await prisma.$queryRaw<Array<Record<string, unknown>>>`
      SELECT "id", "name", "email", "passwordHash", "role"::text AS "role",
             "isActive", "lastLoginAt", "createdAt", "updatedAt"
      FROM "User"
      ORDER BY "createdAt" ASC
    `;
    const legacyCount = rows.filter(
      (r) => r.role !== "SUPER_ADMIN" && r.role !== "ADMIN_LTMNU",
    ).length;
    if (legacyCount > 0) {
      console.warn(
        `[db:backup] Menormalisasi ${legacyCount} akun User role lama -> ADMIN_LTMNU.`,
      );
    }
    return rows.map((row) => ({
      ...row,
      role: normalizeUserRole(row.role),
    }));
  } catch (error: unknown) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2021"
    ) {
      return [];
    }
    throw error;
  }
}

async function safeFindMany<T>(
  tableName: string,
  query: () => Promise<T[]>,
): Promise<T[]> {
  try {
    return await query();
  } catch (error: unknown) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2021"
    ) {
      console.warn(
        `[db:backup] Tabel "${tableName}" belum ada di database, dilewati.`,
      );
      return [];
    }
    throw error;
  }
}

async function backupDatabase(): Promise<void> {
  const { prisma, pool } = createPrismaClient();

  try {
    const [
      districts,
      villages,
      facilityMasters,
      indicatorMasters,
      masjidDirectories,
      users,
      heroSlides,
      organizationProfiles,
      boardMembers,
      organizationTimelines,
      priorityPrograms,
      activitySchedules,
      siteSettings,
      takmirDigitalSections,
      cmsPages,
      cmsSections,
      cmsMedia,
      cmsContentRevisions,
      cmsLeads,
      cmsSiteSettings,
      articles,
      posts,
      galleryItems,
      contactSubmissions,
      crowdfundingCampaigns,
      campaigns,
      campaignItems,
      goodsClaims,
      donations,
      financialTransactions,
      financeLedgers,
      ziswafRecords,
      qurbanParticipants,
      masjidAssets,
      officerSchedules,
      facilityBookings,
      tenantSubscriptions,
      privateDocuments,
      auditLogs,
    ] = await Promise.all([
      safeFindMany("District", () =>
        prisma.district.findMany({ orderBy: { code: "asc" } }),
      ),
      safeFindMany("Village", () =>
        prisma.village.findMany({ orderBy: { code: "asc" } }),
      ),
      safeFindMany("FacilityMaster", () =>
        prisma.facilityMaster.findMany({ orderBy: { code: "asc" } }),
      ),
      safeFindMany("IndicatorMaster", () =>
        prisma.indicatorMaster.findMany({ orderBy: { code: "asc" } }),
      ),
      safeFindMany("MasjidDirectory", () => prisma.masjidDirectory.findMany()),
      safeBackupUsers(prisma),
      safeFindMany("HeroSlide", () =>
        prisma.heroSlide.findMany({ orderBy: { sortOrder: "asc" } }),
      ),
      safeFindMany("OrganizationProfile", () =>
        prisma.organizationProfile.findMany(),
      ),
      safeFindMany("BoardMember", () =>
        prisma.boardMember.findMany({ orderBy: { sortOrder: "asc" } }),
      ),
      safeFindMany("OrganizationTimeline", () =>
        prisma.organizationTimeline.findMany({ orderBy: { sortOrder: "asc" } }),
      ),
      safeFindMany("PriorityProgram", () =>
        prisma.priorityProgram.findMany({ orderBy: { sortOrder: "asc" } }),
      ),
      safeFindMany("ActivitySchedule", () =>
        prisma.activitySchedule.findMany({ orderBy: { startDate: "asc" } }),
      ),
      safeFindMany("SiteSetting", () => prisma.siteSetting.findMany()),
      safeFindMany("TakmirDigitalSection", () =>
        prisma.takmirDigitalSection.findMany(),
      ),
      safeFindMany("CmsPage", () => prisma.cmsPage.findMany()),
      safeFindMany("CmsSection", () =>
        prisma.cmsSection.findMany({ orderBy: { sortOrder: "asc" } }),
      ),
      safeFindMany("CmsMedia", () => prisma.cmsMedia.findMany()),
      safeFindMany("CmsContentRevision", () =>
        prisma.cmsContentRevision.findMany(),
      ),
      safeFindMany("CmsLead", () => prisma.cmsLead.findMany()),
      safeFindMany("CmsSiteSetting", () => prisma.cmsSiteSetting.findMany()),
      safeFindMany("Article", () => prisma.article.findMany()),
      safeFindMany("Post", () => prisma.post.findMany()),
      safeFindMany("GalleryItem", () =>
        prisma.galleryItem.findMany({ orderBy: { sortOrder: "asc" } }),
      ),
      safeFindMany("ContactSubmission", () =>
        prisma.contactSubmission.findMany(),
      ),
      safeFindMany("CrowdfundingCampaign", () =>
        prisma.crowdfundingCampaign.findMany(),
      ),
      safeFindMany("Campaign", () => prisma.campaign.findMany()),
      safeFindMany("CampaignItem", () => prisma.campaignItem.findMany()),
      safeFindMany("GoodsClaim", () => prisma.goodsClaim.findMany()),
      safeFindMany("Donation", () => prisma.donation.findMany()),
      safeFindMany("FinancialTransaction", () =>
        prisma.financialTransaction.findMany(),
      ),
      safeFindMany("FinanceLedger", () => prisma.financeLedger.findMany()),
      safeFindMany("ZiswafRecord", () => prisma.ziswafRecord.findMany()),
      safeFindMany("QurbanParticipant", () =>
        prisma.qurbanParticipant.findMany(),
      ),
      safeFindMany("MasjidAsset", () => prisma.masjidAsset.findMany()),
      safeFindMany("OfficerSchedule", () => prisma.officerSchedule.findMany()),
      safeFindMany("FacilityBooking", () => prisma.facilityBooking.findMany()),
      safeFindMany("TenantSubscription", () =>
        prisma.tenantSubscription.findMany(),
      ),
      safeFindMany("PrivateDocument", () => prisma.privateDocument.findMany()),
      safeFindMany("AuditLog", () => prisma.auditLog.findMany()),
    ]);

    const data = {
      districts,
      villages,
      facilityMasters,
      indicatorMasters,
      masjidDirectories,
      users,
      heroSlides,
      organizationProfiles,
      boardMembers,
      organizationTimelines,
      priorityPrograms,
      activitySchedules,
      siteSettings,
      takmirDigitalSections,
      cmsPages,
      cmsSections,
      cmsMedia,
      cmsContentRevisions,
      cmsLeads,
      cmsSiteSettings,
      articles,
      posts,
      galleryItems,
      contactSubmissions,
      crowdfundingCampaigns,
      campaigns,
      campaignItems,
      goodsClaims,
      donations,
      financialTransactions,
      financeLedgers,
      ziswafRecords,
      qurbanParticipants,
      masjidAssets,
      officerSchedules,
      facilityBookings,
      tenantSubscriptions,
      privateDocuments,
      auditLogs,
    };

    const counts = Object.fromEntries(
      Object.entries(data).map(([table, rows]) => [table, rows.length]),
    );

    const payload = {
      version: 1,
      app: "ltmnu-portal",
      exportedAt: new Date().toISOString(),
      counts,
      data,
    };

    const backupDir = path.resolve(process.cwd(), "backups");
    await mkdir(backupDir, { recursive: true });

    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const filePath = path.join(
      backupDir,
      `ltmnu-portal-backup-${timestamp}.json`,
    );

    await writeFile(
      filePath,
      JSON.stringify(
        payload,
        (_key, value: unknown) =>
          typeof value === "bigint" ? value.toString() : value,
        2,
      ),
      "utf8",
    );

    console.info("[db:backup] Backup berhasil disimpan:", filePath);
    console.info("[db:backup] Ringkasan jumlah baris:", counts);
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

backupDatabase().catch((error: unknown) => {
  console.error("[db:backup] Gagal melakukan backup:", error);
  process.exitCode = 1;
});
