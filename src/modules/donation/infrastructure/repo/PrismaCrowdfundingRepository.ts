import type { PrismaClient } from "@/generated/prisma/client";
import { prisma as defaultPrisma } from "@/libs/prisma";
import { resolveLocalUserId } from "@/libs/resolveLocalUserId";
import { mapLegacyDonationStatusToPaymentStatus } from "@/modules/crowdfunding/domain/mappers/DonationBridgeMapper";
import type {
  CreateDonationData,
  CrowdfundingCampaignRecord,
  CrowdfundingRepository,
  CrowdfundingStatus,
  DonationRecord,
  DonationRecordStatus,
  UpsertCampaignData,
  VerifiedDonationAtomicResult,
} from "@/modules/donation/domain/interfaces/DonationInterfaces";
import { mapCashbookToLedgerEntry } from "@/modules/finance/domain/mappers/CashbookBridgeMapper";

function mapCampaign(row: {
  id: string;
  title: string;
  slug: string;
  category: string;
  summary: string;
  targetAmount: unknown;
  collectedAmount: unknown;
  startDate: Date;
  endDate: Date;
  coverImageUrl: string | null;
  coverImageAlt: string | null;
  status: string;
  updatedAt: Date;
}): CrowdfundingCampaignRecord {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    category: row.category,
    summary: row.summary,
    targetAmount: Number(row.targetAmount),
    collectedAmount: Number(row.collectedAmount),
    startDate: row.startDate,
    endDate: row.endDate,
    coverImageUrl: row.coverImageUrl,
    coverImageAlt: row.coverImageAlt,
    status: row.status as CrowdfundingStatus,
    updatedAt: row.updatedAt,
  };
}

function mapDonation(row: {
  id: string;
  crowdfundingCampaignId: string | null;
  crowdfundingCampaign?: { title: string } | null;
  donorName: string;
  isAnonymous: boolean;
  donorEmail: string | null;
  donorPhone: string | null;
  amount: unknown;
  prayer: string | null;
  paymentRef: string | null;
  status: string;
  verifiedById: string | null;
  verifiedAt: Date | null;
  financialTransactionId: string | null;
  createdAt: Date;
}): DonationRecord {
  return {
    id: row.id,
    crowdfundingCampaignId: row.crowdfundingCampaignId ?? "",
    campaignTitle: row.crowdfundingCampaign?.title,
    donorName: row.donorName,
    isAnonymous: row.isAnonymous,
    donorEmail: row.donorEmail,
    donorPhone: row.donorPhone,
    amount: Number(row.amount),
    prayer: row.prayer,
    paymentRef: row.paymentRef,
    status: row.status as DonationRecordStatus,
    verifiedById: row.verifiedById,
    verifiedAt: row.verifiedAt,
    financialTransactionId: row.financialTransactionId,
    createdAt: row.createdAt,
  };
}

export class PrismaCrowdfundingRepository implements CrowdfundingRepository {
  private readonly prisma: PrismaClient;

  public constructor(prisma: PrismaClient = defaultPrisma) {
    this.prisma = prisma;
  }

  public async listCampaigns(
    onlyActive = false,
  ): Promise<readonly CrowdfundingCampaignRecord[]> {
    const rows = await this.prisma.crowdfundingCampaign.findMany({
      where: onlyActive ? { status: "ACTIVE" } : undefined,
      orderBy: [{ createdAt: "desc" }],
    });
    return rows.map(mapCampaign);
  }

  public async findCampaignById(
    id: string,
  ): Promise<CrowdfundingCampaignRecord | null> {
    const row = await this.prisma.crowdfundingCampaign.findUnique({
      where: { id },
    });
    return row ? mapCampaign(row) : null;
  }

  public async findCampaignBySlug(
    slug: string,
  ): Promise<CrowdfundingCampaignRecord | null> {
    const row = await this.prisma.crowdfundingCampaign.findUnique({
      where: { slug },
    });
    return row ? mapCampaign(row) : null;
  }

  public async upsertCampaign(
    data: UpsertCampaignData,
  ): Promise<CrowdfundingCampaignRecord> {
    if (data.id) {
      const updated = await this.prisma.crowdfundingCampaign.update({
        where: { id: data.id },
        data: {
          title: data.title,
          slug: data.slug,
          category: data.category,
          summary: data.summary,
          targetAmount: data.targetAmount,
          startDate: data.startDate,
          endDate: data.endDate,
          coverImageUrl: data.coverImageUrl ?? null,
          coverImageAlt: data.coverImageAlt ?? null,
          status: data.status,
        },
      });
      return mapCampaign(updated);
    }

    const created = await this.prisma.crowdfundingCampaign.create({
      data: {
        title: data.title,
        slug: data.slug,
        category: data.category,
        summary: data.summary,
        targetAmount: data.targetAmount,
        startDate: data.startDate,
        endDate: data.endDate,
        coverImageUrl: data.coverImageUrl ?? null,
        coverImageAlt: data.coverImageAlt ?? null,
        status: data.status,
      },
    });
    return mapCampaign(created);
  }

  public async listDonations(filter?: {
    readonly status?: DonationRecordStatus;
    readonly limit?: number;
  }): Promise<readonly DonationRecord[]> {
    const rows = await this.prisma.donation.findMany({
      where: {
        crowdfundingCampaignId: { not: null },
        ...(filter?.status ? { status: filter.status } : {}),
      },
      include: {
        crowdfundingCampaign: { select: { title: true } },
      },
      orderBy: { createdAt: "desc" },
      take: filter?.limit ?? 50,
    });

    return rows.map(mapDonation);
  }

  public async findDonationById(id: string): Promise<DonationRecord | null> {
    const row = await this.prisma.donation.findUnique({
      where: { id },
      include: {
        crowdfundingCampaign: { select: { title: true } },
      },
    });
    return row ? mapDonation(row) : null;
  }

  public async createDonation(
    data: CreateDonationData,
  ): Promise<DonationRecord> {
    const row = await this.prisma.donation.create({
      data: {
        crowdfundingCampaignId: data.crowdfundingCampaignId,
        donorName: data.donorName,
        isAnonymous: data.isAnonymous,
        donorEmail: data.donorEmail ?? null,
        donorPhone: data.donorPhone ?? null,
        amount: data.amount,
        prayer: data.prayer ?? null,
        paymentRef: data.paymentRef ?? null,
        status: "PENDING",
      },
      include: {
        crowdfundingCampaign: { select: { title: true } },
      },
    });
    return mapDonation(row);
  }

  public async verifyDonationAtomically(params: {
    readonly donationId: string;
    readonly verifiedById: string;
    readonly verifiedAt: Date;
    readonly category: string;
    readonly description: string;
  }): Promise<VerifiedDonationAtomicResult> {
    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.donation.findUnique({
        where: { id: params.donationId },
        include: {
          crowdfundingCampaign: { select: { title: true } },
        },
      });

      if (!existing || !existing.crowdfundingCampaignId) {
        throw new Error("Donasi tidak ditemukan.");
      }

      if (existing.status !== "PENDING") {
        throw new Error(
          `Donasi sudah diproses dengan status ${existing.status}.`,
        );
      }

      const amountNumber = Number(existing.amount);
      const localVerifierId = await resolveLocalUserId(tx, params.verifiedById);

      const transaction = await tx.financialTransaction.create({
        data: {
          type: "INCOME",
          category: params.category,
          amount: amountNumber,
          description: params.description,
          transactionDate: params.verifiedAt,
          referenceNo: existing.paymentRef ?? existing.id,
          recordedById: localVerifierId,
        },
      });

      const ledgerEntry = mapCashbookToLedgerEntry({
        id: transaction.id,
        type: transaction.type,
        category: transaction.category,
        amount: Number(transaction.amount),
        description: transaction.description,
        transactionDate: transaction.transactionDate,
        referenceNo: transaction.referenceNo,
        recordedById: transaction.recordedById,
      });

      await tx.financeLedger.create({
        data: {
          masjidId: ledgerEntry.masjidId,
          walletType: ledgerEntry.walletType,
          type: ledgerEntry.type,
          amount: ledgerEntry.amount,
          category: ledgerEntry.category,
          description: ledgerEntry.description,
          proofDocId: ledgerEntry.proofDocId,
          qrisPaymentRef: ledgerEntry.qrisPaymentRef ?? null,
          recordedByUserId: ledgerEntry.recordedByUserId,
          transactionDate: ledgerEntry.transactionDate,
        },
      });

      const updatedDonation = await tx.donation.update({
        where: { id: existing.id },
        data: {
          status: "VERIFIED",
          paymentStatus: "PAID",
          paidAt: params.verifiedAt,
          verifiedById: localVerifierId,
          verifiedAt: params.verifiedAt,
          financialTransactionId: transaction.id,
        },
        include: {
          crowdfundingCampaign: { select: { title: true } },
        },
      });

      const updatedCampaign = await tx.crowdfundingCampaign.update({
        where: { id: existing.crowdfundingCampaignId },
        data: {
          collectedAmount: {
            increment: amountNumber,
          },
        },
      });

      return {
        donation: mapDonation(updatedDonation),
        transactionId: transaction.id,
        updatedCollectedAmount: Number(updatedCampaign.collectedAmount),
      };
    });
  }

  public async rejectDonation(
    donationId: string,
    verifiedById: string,
  ): Promise<DonationRecord> {
    const localVerifierId = await resolveLocalUserId(this.prisma, verifiedById);
    const updated = await this.prisma.donation.update({
      where: { id: donationId },
      data: {
        status: "REJECTED",
        paymentStatus: mapLegacyDonationStatusToPaymentStatus("REJECTED"),
        verifiedById: localVerifierId,
        verifiedAt: new Date(),
      },
      include: {
        crowdfundingCampaign: { select: { title: true } },
      },
    });
    return mapDonation(updated);
  }
}
