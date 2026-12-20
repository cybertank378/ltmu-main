import type { Metadata } from "next";
import {
  getCachedActiveCampaigns,
  getCachedVerifiedDonations,
} from "@/libs/publicCachedQueries";
import { DonationPublicSection } from "@/sections/donation/pages/DonationPublicSection";

export const metadata: Metadata = {
  title: "Crowdfunding Kemakmuran Masjid | LTMNU Kota Tangerang",
  description:
    "Salurkan donasi dan infaq untuk pengadaan sarana ibadah, sanitasi ramah lansia, kafalah marbot, dan energi surya masjid di Kota Tangerang.",
};

export default async function CrowdfundingPublicPage() {
  const [campaigns, verifiedDonations] = await Promise.all([
    getCachedActiveCampaigns(),
    getCachedVerifiedDonations(),
  ]);

  return (
    <DonationPublicSection
      campaigns={campaigns}
      verifiedDonations={verifiedDonations}
    />
  );
}
