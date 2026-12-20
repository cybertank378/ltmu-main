import type { CampaignDTO } from "@/modules/crowdfunding/domain/dto/CrowdfundingDTO";
import { CrowdfundingDetailField } from "@/sections/crowdfunding/atoms/CrowdfundingDetailField";

interface CrowdfundingDetailCardProps {
  readonly campaign: CampaignDTO;
}

export function CrowdfundingDetailCard({
  campaign,
}: CrowdfundingDetailCardProps) {
  return (
    <article className="space-y-5 rounded-xl border border-slate-200 bg-white p-6">
      <h2 className="text-xl font-bold text-slate-900">{campaign.title}</h2>
      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <CrowdfundingDetailField label="Tipe Program" value={campaign.type} />
        <CrowdfundingDetailField label="Status" value={campaign.status} />
        <CrowdfundingDetailField
          label="Jumlah Item"
          value={`${campaign.items.length} item`}
        />
      </dl>
      <p className="text-sm leading-relaxed text-slate-700">
        {campaign.description}
      </p>
    </article>
  );
}
