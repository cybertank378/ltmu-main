import type {
  CrowdfundingCampaignRecord,
  DonationRecord,
} from "@/modules/donation/domain/interfaces/DonationInterfaces";
import { GoodsHibahClaimsPanel } from "@/sections/crowdfunding/organisms/GoodsHibahClaimsPanel";
import { DonationHeroCard } from "@/sections/donation/atoms/DonationHeroCard";
import { CrowdfundingManager } from "@/sections/donation/organisms/CrowdfundingManager";

interface DonationSectionProps {
  readonly campaigns: readonly CrowdfundingCampaignRecord[];
  readonly donations: readonly DonationRecord[];
  readonly canVerifyDonations: boolean;
  readonly canManageCampaigns: boolean;
}

export function DonationSection({
  campaigns,
  donations,
  canVerifyDonations,
  canManageCampaigns,
}: DonationSectionProps) {
  const pendingCount = donations.filter((d) => d.status === "PENDING").length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold tracking-tight text-slate-950">
          Manajemen Crowdfunding &amp; Verifikasi Donasi
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Kelola kampanye kemakmuran masjid dan verifikasi donasi masuk secara
          atomik ke Buku Kas.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <DonationHeroCard label="Total Kampanye" value={campaigns.length} />
        <DonationHeroCard label="Donasi Tercatat" value={donations.length} />
        <DonationHeroCard label="Menunggu Verifikasi" value={pendingCount} />
      </div>
      <CrowdfundingManager
        campaigns={campaigns}
        donations={donations}
        canVerifyDonations={canVerifyDonations}
        canManageCampaigns={canManageCampaigns}
      />
      <GoodsHibahClaimsPanel />
    </div>
  );
}
