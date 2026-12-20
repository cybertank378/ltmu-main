import type { CampaignType } from "@/modules/crowdfunding/domain/dto/CrowdfundingDTO";

export interface CrowdfundingFilter {
  readonly type?: CampaignType;
  readonly masjidId?: string;
}
