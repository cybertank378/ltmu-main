export type CampaignType = "MONEY" | "GOODS_OFFER" | "GOODS_REQUEST";
export type CampaignStatus = "DRAFT" | "ACTIVE" | "COMPLETED" | "CLOSED";
export type GoodsCondition = "NEW" | "LIKE_NEW" | "GOOD" | "FAIR";
export type GoodsClaimStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "HANDED_OVER";
export type DonationPaymentStatus = "PENDING" | "PAID" | "FAILED" | "EXPIRED";

export interface CampaignItemDTO {
  readonly id: string;
  readonly campaignId: string;
  readonly itemName: string;
  readonly category: string;
  readonly condition: GoodsCondition;
  readonly qtyTotal: number;
  readonly qtyAvailable: number;
  readonly unit: string;
  readonly documentId: string | null;
  readonly sourceAssetId: string | null;
  readonly version: number;
}

export interface CampaignDTO {
  readonly id: string;
  readonly type: CampaignType;
  readonly title: string;
  readonly slug: string;
  readonly description: string;
  readonly creatorUserId: string;
  readonly masjidId: string;
  readonly targetAmount: number;
  readonly collectedAmount: number;
  readonly status: CampaignStatus;
  readonly version: number;
  readonly items: readonly CampaignItemDTO[];
  readonly createdAt: string;
}

export interface GoodsClaimDTO {
  readonly id: string;
  readonly campaignItemId: string;
  readonly campaignMasjidId: string;
  readonly requesterUserId: string;
  readonly requesterMasjidId: string;
  readonly qtyRequested: number;
  readonly notes: string | null;
  readonly status: GoodsClaimStatus;
  readonly handoverDocumentId: string | null;
  readonly reviewedByUserId: string | null;
  readonly reviewedAt: string | null;
  readonly handedOverAt: string | null;
  readonly createdAt: string;
}

export interface CreateCampaignItemInput {
  readonly itemName: string;
  readonly category: string;
  readonly condition: GoodsCondition;
  readonly qtyTotal: number;
  readonly unit: string;
  readonly documentId?: string | null;
  readonly sourceAssetId?: string | null;
}

export interface CreateCampaignInput {
  readonly type: CampaignType;
  readonly title: string;
  readonly slug?: string;
  readonly description: string;
  readonly masjidId: string;
  readonly targetAmount?: number;
  readonly items?: readonly CreateCampaignItemInput[];
}

export interface SubmitGoodsClaimInput {
  readonly campaignItemId: string;
  readonly requesterMasjidId: string;
  readonly qtyRequested: number;
  readonly notes?: string;
}

export interface ApproveGoodsClaimInput {
  readonly claimId: string;
  readonly decision: "APPROVE" | "REJECT";
}

export interface ConfirmHandoverInput {
  readonly claimId: string;
  readonly proofStoragePath: string;
  readonly proofFileName: string;
  readonly proofMimeType: string;
}

export interface PaymentWebhookInput {
  readonly rawBody: string;
  readonly signatureHeader: string | null;
  readonly paymentRef: string;
  readonly amount: number;
  readonly status: DonationPaymentStatus;
}

export interface PaymentWebhookResultDTO {
  readonly paymentRef: string;
  readonly status: DonationPaymentStatus;
  readonly updated: boolean;
}
