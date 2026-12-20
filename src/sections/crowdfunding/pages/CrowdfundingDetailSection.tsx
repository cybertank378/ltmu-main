import type { CampaignDTO } from "@/modules/crowdfunding/domain/dto/CrowdfundingDTO";
import { CrowdfundingDetailView } from "@/sections/crowdfunding/organisms/CrowdfundingDetailView";

interface CrowdfundingDetailSectionProps {
  readonly campaign: CampaignDTO;
}

export function CrowdfundingDetailSection({
  campaign,
}: CrowdfundingDetailSectionProps) {
  return <CrowdfundingDetailView campaign={campaign} />;
}
