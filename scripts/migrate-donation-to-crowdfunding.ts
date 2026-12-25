import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { PrismaClient } from "@/generated/prisma/client";
import {
  mapLegacyCampaignToUnifiedCampaign,
  mapLegacyDonationStatusToPaymentStatus,
} from "@/modules/crowdfunding/domain/mappers/DonationBridgeMapper";

const shouldApply = process.argv.includes("--apply");

async function main() {
  const connectionString = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DIRECT_URL atau DATABASE_URL belum disetel.");
  }

  const pool = new Pool({ connectionString });
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter });

  try {
    const fallbackAdmin = await prisma.user.findFirst({
      where: { isActive: true },
      orderBy: [{ role: "asc" }, { createdAt: "asc" }],
      select: { id: true },
    });

    const [legacyCampaigns, existingCampaigns, legacyDonations] =
      await Promise.all([
        prisma.crowdfundingCampaign.findMany({
          orderBy: { createdAt: "asc" },
        }),
        prisma.campaign.findMany({
          select: { id: true, slug: true },
        }),
        prisma.donation.findMany({
          where: { crowdfundingCampaignId: { not: null } },
          select: {
            id: true,
            campaignId: true,
            crowdfundingCampaignId: true,
            status: true,
            paymentStatus: true,
          },
        }),
      ]);

    const slugToUnifiedId = new Map<string, string>(
      existingCampaigns.map((c) => [c.slug, c.id]),
    );
    const campaignsToCreate = legacyCampaigns.filter(
      (row) => !slugToUnifiedId.has(row.slug),
    );
    const legacyIdToSlug = new Map<string, string>(
      legacyCampaigns.map((c) => [c.id, c.slug]),
    );

    const donationsToUpdate = legacyDonations.filter((donation) => {
      const targetPaymentStatus = mapLegacyDonationStatusToPaymentStatus(
        donation.status,
      );
      return (
        donation.campaignId === null ||
        donation.paymentStatus !== targetPaymentStatus
      );
    });

    console.log(
      JSON.stringify(
        {
          mode: shouldApply ? "APPLY" : "DRY_RUN",
          campaignsTotal: legacyCampaigns.length,
          campaignsAlreadyMapped:
            legacyCampaigns.length - campaignsToCreate.length,
          campaignsToCreate: campaignsToCreate.length,
          donationsTotal: legacyDonations.length,
          donationsToUpdate: donationsToUpdate.length,
        },
        null,
        2,
      ),
    );

    if (!shouldApply) {
      return;
    }

    if (campaignsToCreate.length > 0 && !fallbackAdmin) {
      throw new Error(
        "Tidak ditemukan user aktif sebagai creatorUserId untuk Campaign baru.",
      );
    }

    await prisma.$transaction(async (tx) => {
      for (const row of campaignsToCreate) {
        const mapped = mapLegacyCampaignToUnifiedCampaign(
          {
            slug: row.slug,
            title: row.title,
            summary: row.summary,
            targetAmount: Number(row.targetAmount),
            collectedAmount: Number(row.collectedAmount),
            status: row.status,
          },
          fallbackAdmin?.id ?? "",
        );

        const created = await tx.campaign.create({
          data: mapped,
          select: { id: true, slug: true },
        });
        slugToUnifiedId.set(created.slug, created.id);
      }

      for (const donation of donationsToUpdate) {
        const slug = donation.crowdfundingCampaignId
          ? legacyIdToSlug.get(donation.crowdfundingCampaignId)
          : undefined;
        const unifiedCampaignId = slug ? slugToUnifiedId.get(slug) : undefined;
        const targetPaymentStatus = mapLegacyDonationStatusToPaymentStatus(
          donation.status,
        );

        await tx.donation.update({
          where: { id: donation.id },
          data: {
            ...(donation.campaignId === null && unifiedCampaignId
              ? { campaignId: unifiedCampaignId }
              : {}),
            ...(donation.paymentStatus !== targetPaymentStatus
              ? { paymentStatus: targetPaymentStatus }
              : {}),
          },
        });
      }
    });

    console.log(
      `Backfill selesai: ${campaignsToCreate.length} campaign dibuat, ${donationsToUpdate.length} donasi disinkronkan.`,
    );
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

main().catch((error: unknown) => {
  console.error("Gagal menjalankan backfill donation -> crowdfunding:", error);
  process.exit(1);
});
