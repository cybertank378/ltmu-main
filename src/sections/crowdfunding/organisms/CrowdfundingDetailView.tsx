import type { CampaignDTO } from "@/modules/crowdfunding/domain/dto/CrowdfundingDTO";
import { CrowdfundingDetailCard } from "@/sections/crowdfunding/molecules/CrowdfundingDetailCard";

interface CrowdfundingDetailViewProps {
  readonly campaign: CampaignDTO;
}

export function CrowdfundingDetailView({
  campaign,
}: CrowdfundingDetailViewProps) {
  return <CrowdfundingDetailCard campaign={campaign} />;
}
