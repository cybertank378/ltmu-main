import type { CampaignDTO } from "@/modules/crowdfunding/domain/dto/CrowdfundingDTO";
import { CrowdfundingHeroView } from "@/sections/crowdfunding/molecules/CrowdfundingHeroView";
import { CrowdfundingTableView } from "@/sections/crowdfunding/molecules/CrowdfundingTableView";
import { GoodsHibahCatalog } from "@/sections/crowdfunding/organisms/GoodsHibahCatalog";

interface CrowdfundingViewProps {
  readonly campaigns: readonly CampaignDTO[];
  readonly requesterMasjidId: string;
}

export function CrowdfundingView({
  campaigns,
  requesterMasjidId,
}: CrowdfundingViewProps) {
  return (
    <div className="space-y-8">
      <CrowdfundingHeroView totalCampaigns={campaigns.length} />
      <GoodsHibahCatalog
        campaigns={campaigns}
        requesterMasjidId={requesterMasjidId}
      />
      <CrowdfundingTableView campaigns={campaigns} />
    </div>
  );
}
