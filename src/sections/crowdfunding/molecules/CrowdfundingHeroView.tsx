import { CrowdfundingHeroCard } from "@/sections/crowdfunding/atoms/CrowdfundingHeroCard";

interface CrowdfundingHeroViewProps {
  readonly totalCampaigns: number;
}

export function CrowdfundingHeroView({
  totalCampaigns,
}: CrowdfundingHeroViewProps) {
  return (
    <CrowdfundingHeroCard
      title="Donasi Uang & Bursa Hibah Barang Antar-Masjid"
      subtitle={`${totalCampaigns} program aktif untuk pemerataan sarana ibadah dan kemakmuran masjid se-Kota Tangerang.`}
    />
  );
}
