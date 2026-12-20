import { OptimisticLockError } from "@/core/errors/OptimisticLockError";
import type {
  Campaign,
  CampaignItem,
  GoodsClaim,
  PrismaClient,
} from "@/generated/prisma/client";
import { PrismaTransaction } from "@/libs/PrismaTransaction";
import { prisma as defaultPrisma } from "@/libs/prisma";
import type {
  CampaignDTO,
  CampaignItemDTO,
  CampaignType,
  CreateCampaignInput,
  DonationPaymentStatus,
  GoodsClaimDTO,
} from "@/modules/crowdfunding/domain/dto/CrowdfundingDTO";
import type {
  ClaimWithItemContext,
  CrowdfundingRepository,
  PrivateDocumentCreateInput,
} from "@/modules/crowdfunding/domain/interfaces/CrowdfundingRepository";

function mapItem(item: CampaignItem): CampaignItemDTO {
  return {
    id: item.id,
    campaignId: item.campaignId,
    itemName: item.itemName,
    category: item.category,
    condition: item.condition,
    qtyTotal: item.qtyTotal,
    qtyAvailable: item.qtyAvailable,
    unit: item.unit,
    documentId: item.documentId,
    sourceAssetId: item.sourceAssetId,
    version: item.version,
  };
}

function mapCampaign(
  campaign: Campaign & { readonly items: readonly CampaignItem[] },
): CampaignDTO {
  return {
    id: campaign.id,
    type: campaign.type,
    title: campaign.title,
    slug: campaign.slug,
    description: campaign.description,
    creatorUserId: campaign.creatorUserId,
    masjidId: campaign.masjidId,
    targetAmount: Number(campaign.targetAmount),
    collectedAmount: Number(campaign.collectedAmount),
    status: campaign.status,
    version: campaign.version,
    items: campaign.items.map(mapItem),
    createdAt: campaign.createdAt.toISOString(),
  };
}

function mapClaim(claim: GoodsClaim, campaignMasjidId: string): GoodsClaimDTO {
  return {
    id: claim.id,
    campaignItemId: claim.campaignItemId,
    campaignMasjidId,
    requesterUserId: claim.requesterUserId,
    requesterMasjidId: claim.requesterMasjidId,
    qtyRequested: claim.qtyRequested,
    notes: claim.notes,
    status: claim.status,
    handoverDocumentId: claim.handoverDocumentId,
    reviewedByUserId: claim.reviewedByUserId,
    reviewedAt: claim.reviewedAt ? claim.reviewedAt.toISOString() : null,
    handedOverAt: claim.handedOverAt ? claim.handedOverAt.toISOString() : null,
    createdAt: claim.createdAt.toISOString(),
  };
}

export class PrismaCrowdfundingRepository implements CrowdfundingRepository {
  private readonly prisma: PrismaClient;
  private readonly transaction: PrismaTransaction;

  public constructor(prismaClient: PrismaClient = defaultPrisma) {
    this.prisma = prismaClient;
    this.transaction = new PrismaTransaction(prismaClient);
  }

  public async findCampaignBySlug(slug: string): Promise<CampaignDTO | null> {
    const found = await this.prisma.campaign.findUnique({
      where: { slug },
      include: { items: true },
    });
    return found ? mapCampaign(found) : null;
  }

  public async createCampaign(
    input: CreateCampaignInput & {
      readonly slug: string;
      readonly creatorUserId: string;
    },
  ): Promise<CampaignDTO> {
    const created = await this.prisma.campaign.create({
      data: {
        type: input.type,
        title: input.title,
        slug: input.slug,
        description: input.description,
        creatorUserId: input.creatorUserId,
        masjidId: input.masjidId,
        targetAmount: input.targetAmount ?? 0,
        status: "ACTIVE",
        ...(input.items && input.items.length > 0
          ? {
              items: {
                create: input.items.map((item) => ({
                  itemName: item.itemName,
                  category: item.category,
                  condition: item.condition,
                  qtyTotal: item.qtyTotal,
                  qtyAvailable: item.qtyTotal,
                  unit: item.unit,
                  documentId: item.documentId ?? null,
                  sourceAssetId: item.sourceAssetId ?? null,
                })),
              },
            }
          : {}),
      },
      include: { items: true },
    });

    return mapCampaign(created);
  }

  public async listActiveCampaigns(
    type?: CampaignType,
  ): Promise<readonly CampaignDTO[]> {
    const records = await this.prisma.campaign.findMany({
      where: {
        deletedAt: null,
        status: "ACTIVE",
        ...(type ? { type } : {}),
      },
      include: { items: true },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
    return records.map(mapCampaign);
  }

  public async findItemWithCampaign(itemId: string): Promise<{
    readonly item: CampaignItemDTO;
    readonly campaignMasjidId: string;
    readonly campaignType: CampaignType;
  } | null> {
    const record = await this.prisma.campaignItem.findUnique({
      where: { id: itemId },
      include: { campaign: { select: { masjidId: true, type: true } } },
    });
    if (!record) {
      return null;
    }
    return {
      item: mapItem(record),
      campaignMasjidId: record.campaign.masjidId,
      campaignType: record.campaign.type,
    };
  }

  public async createGoodsClaim(input: {
    readonly campaignItemId: string;
    readonly requesterUserId: string;
    readonly requesterMasjidId: string;
    readonly qtyRequested: number;
    readonly notes: string | null;
  }): Promise<GoodsClaimDTO> {
    const created = await this.prisma.goodsClaim.create({
      data: {
        campaignItemId: input.campaignItemId,
        requesterUserId: input.requesterUserId,
        requesterMasjidId: input.requesterMasjidId,
        qtyRequested: input.qtyRequested,
        notes: input.notes,
        status: "PENDING",
      },
      include: {
        campaignItem: {
          include: { campaign: { select: { masjidId: true } } },
        },
      },
    });
    return mapClaim(created, created.campaignItem.campaign.masjidId);
  }

  public async findClaimWithItem(
    claimId: string,
  ): Promise<ClaimWithItemContext | null> {
    const record = await this.prisma.goodsClaim.findUnique({
      where: { id: claimId },
      include: {
        campaignItem: {
          include: { campaign: { select: { masjidId: true } } },
        },
      },
    });

    if (!record) {
      return null;
    }

    const campaignMasjidId = record.campaignItem.campaign.masjidId;
    return {
      claim: mapClaim(record, campaignMasjidId),
      item: mapItem(record.campaignItem),
      campaignMasjidId,
    };
  }

  public async approveClaimWithOptimisticLock(params: {
    readonly claimId: string;
    readonly itemId: string;
    readonly expectedVersion: number;
    readonly qtyToDeduct: number;
    readonly reviewedByUserId: string;
  }): Promise<{
    readonly claim: GoodsClaimDTO;
    readonly item: CampaignItemDTO;
  }> {
    return this.transaction.run(async (tx) => {
      const updatedStock = await tx.campaignItem.updateMany({
        where: {
          id: params.itemId,
          version: params.expectedVersion,
          qtyAvailable: { gte: params.qtyToDeduct },
        },
        data: {
          qtyAvailable: { decrement: params.qtyToDeduct },
          version: { increment: 1 },
        },
      });

      if (updatedStock.count === 0) {
        throw new OptimisticLockError("CampaignItem", params.itemId);
      }

      const claimUpdate = await tx.goodsClaim.updateMany({
        where: {
          id: params.claimId,
          status: "PENDING",
        },
        data: {
          status: "APPROVED",
          reviewedByUserId: params.reviewedByUserId,
          reviewedAt: new Date(),
        },
      });

      if (claimUpdate.count === 0) {
        throw new OptimisticLockError("GoodsClaim", params.claimId);
      }

      const [claimRecord, itemRecord] = await Promise.all([
        tx.goodsClaim.findUniqueOrThrow({
          where: { id: params.claimId },
          include: {
            campaignItem: {
              include: { campaign: { select: { masjidId: true } } },
            },
          },
        }),
        tx.campaignItem.findUniqueOrThrow({ where: { id: params.itemId } }),
      ]);

      return {
        claim: mapClaim(
          claimRecord,
          claimRecord.campaignItem.campaign.masjidId,
        ),
        item: mapItem(itemRecord),
      };
    });
  }

  public async rejectClaim(params: {
    readonly claimId: string;
    readonly reviewedByUserId: string;
  }): Promise<GoodsClaimDTO> {
    const updated = await this.prisma.goodsClaim.update({
      where: { id: params.claimId },
      data: {
        status: "REJECTED",
        reviewedByUserId: params.reviewedByUserId,
        reviewedAt: new Date(),
      },
      include: {
        campaignItem: {
          include: { campaign: { select: { masjidId: true } } },
        },
      },
    });
    return mapClaim(updated, updated.campaignItem.campaign.masjidId);
  }

  public async confirmHandoverWithPrivateDocument(params: {
    readonly claimId: string;
    readonly document: PrivateDocumentCreateInput;
  }): Promise<GoodsClaimDTO> {
    return this.transaction.run(async (tx) => {
      const privateDoc = await tx.privateDocument.create({
        data: {
          storagePath: params.document.storagePath,
          fileName: params.document.fileName,
          mimeType: params.document.mimeType,
          ownerUserId: params.document.ownerUserId,
          masjidId: params.document.masjidId,
          accessPolicy: "MASJID_SCOPE",
        },
      });

      const updated = await tx.goodsClaim.update({
        where: { id: params.claimId },
        data: {
          status: "HANDED_OVER",
          handoverDocumentId: privateDoc.id,
          handedOverAt: new Date(),
        },
        include: {
          campaignItem: {
            include: { campaign: { select: { masjidId: true } } },
          },
        },
      });

      return mapClaim(updated, updated.campaignItem.campaign.masjidId);
    });
  }

  public async settleDonationByPaymentRef(params: {
    readonly paymentRef: string;
    readonly amount: number;
    readonly status: DonationPaymentStatus;
  }): Promise<{
    readonly updated: boolean;
    readonly campaignId: string | null;
  }> {
    return this.transaction.run(async (tx) => {
      const donation = await tx.donation.findUnique({
        where: { paymentRef: params.paymentRef },
      });
      if (!donation || donation.paymentStatus === "PAID") {
        return { updated: false, campaignId: donation?.campaignId ?? null };
      }

      await tx.donation.update({
        where: { id: donation.id },
        data: {
          paymentStatus: params.status,
          paidAt: params.status === "PAID" ? new Date() : null,
        },
      });

      if (params.status === "PAID" && donation.campaignId) {
        await tx.campaign.update({
          where: { id: donation.campaignId },
          data: {
            collectedAmount: { increment: params.amount },
            version: { increment: 1 },
          },
        });
      }

      return { updated: true, campaignId: donation.campaignId };
    });
  }
}
