import type {
  CampaignDTO,
  CampaignItemDTO,
  CampaignType,
  CreateCampaignInput,
  DonationPaymentStatus,
  GoodsClaimDTO,
} from "@/modules/crowdfunding/domain/dto/CrowdfundingDTO";

export interface ClaimWithItemContext {
  readonly claim: GoodsClaimDTO;
  readonly item: CampaignItemDTO;
  readonly campaignMasjidId: string;
}

export interface PrivateDocumentCreateInput {
  readonly storagePath: string;
  readonly fileName: string;
  readonly mimeType: string;
  readonly ownerUserId: string;
  readonly masjidId: string;
}

export interface CrowdfundingRepository {
  findCampaignBySlug(slug: string): Promise<CampaignDTO | null>;
  createCampaign(
    input: CreateCampaignInput & {
      readonly slug: string;
      readonly creatorUserId: string;
    },
  ): Promise<CampaignDTO>;
  listActiveCampaigns(type?: CampaignType): Promise<readonly CampaignDTO[]>;
  findItemWithCampaign(itemId: string): Promise<{
    readonly item: CampaignItemDTO;
    readonly campaignMasjidId: string;
    readonly campaignType: CampaignType;
  } | null>;
  createGoodsClaim(input: {
    readonly campaignItemId: string;
    readonly requesterUserId: string;
    readonly requesterMasjidId: string;
    readonly qtyRequested: number;
    readonly notes: string | null;
  }): Promise<GoodsClaimDTO>;
  findClaimWithItem(claimId: string): Promise<ClaimWithItemContext | null>;
  approveClaimWithOptimisticLock(params: {
    readonly claimId: string;
    readonly itemId: string;
    readonly expectedVersion: number;
    readonly qtyToDeduct: number;
    readonly reviewedByUserId: string;
  }): Promise<{
    readonly claim: GoodsClaimDTO;
    readonly item: CampaignItemDTO;
  }>;
  rejectClaim(params: {
    readonly claimId: string;
    readonly reviewedByUserId: string;
  }): Promise<GoodsClaimDTO>;
  confirmHandoverWithPrivateDocument(params: {
    readonly claimId: string;
    readonly document: PrivateDocumentCreateInput;
  }): Promise<GoodsClaimDTO>;
  settleDonationByPaymentRef(params: {
    readonly paymentRef: string;
    readonly amount: number;
    readonly status: DonationPaymentStatus;
  }): Promise<{
    readonly updated: boolean;
    readonly campaignId: string | null;
  }>;
}
