import type { CampaignDTO } from "@/modules/crowdfunding/domain/dto/CrowdfundingDTO";
import { CrowdfundingView } from "@/sections/crowdfunding/organisms/CrowdfundingView";

interface CrowdfundingSectionProps {
  readonly campaigns: readonly CampaignDTO[];
  readonly requesterMasjidId: string;
}

export function CrowdfundingSection({
  campaigns,
  requesterMasjidId,
}: CrowdfundingSectionProps) {
  return (
    <CrowdfundingView
      campaigns={campaigns}
      requesterMasjidId={requesterMasjidId}
    />
  );
}
