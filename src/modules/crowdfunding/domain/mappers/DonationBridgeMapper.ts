import { CENTRAL_MASJID_ID } from "@/core/constants/finance";
import type { CampaignStatus } from "@/modules/crowdfunding/domain/dto/CrowdfundingDTO";

export type LegacyDonationStatus = "PENDING" | "VERIFIED" | "REJECTED";
export type UnifiedPaymentStatus = "PENDING" | "PAID" | "FAILED" | "EXPIRED";

export interface LegacyCrowdfundingCampaignInput {
  readonly slug: string;
  readonly title: string;
  readonly summary: string;
  readonly targetAmount: number;
  readonly collectedAmount: number;
  readonly status: CampaignStatus;
}

export interface UnifiedCampaignCreateData {
  readonly type: "MONEY";
  readonly title: string;
  readonly slug: string;
  readonly description: string;
  readonly creatorUserId: string;
  readonly masjidId: string;
  readonly targetAmount: number;
  readonly collectedAmount: number;
  readonly status: CampaignStatus;
}

export function mapLegacyDonationStatusToPaymentStatus(
  status: LegacyDonationStatus,
): UnifiedPaymentStatus {
  switch (status) {
    case "VERIFIED":
      return "PAID";
    case "REJECTED":
      return "FAILED";
    default:
      return "PENDING";
  }
}

export function mapLegacyCampaignToUnifiedCampaign(
  row: LegacyCrowdfundingCampaignInput,
  creatorUserId: string,
): UnifiedCampaignCreateData {
  return {
    type: "MONEY",
    title: row.title,
    slug: row.slug,
    description: row.summary,
    creatorUserId,
    masjidId: CENTRAL_MASJID_ID,
    targetAmount: row.targetAmount,
    collectedAmount: row.collectedAmount,
    status: row.status,
  };
}
