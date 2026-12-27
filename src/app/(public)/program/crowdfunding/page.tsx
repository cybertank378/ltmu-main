import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  buildBreadcrumbJsonLd,
  buildPublicMetadata,
} from "@/core/seo/metadata";
import {
  getCachedActiveCampaigns,
  getCachedVerifiedDonations,
} from "@/libs/publicCachedQueries";
import { DonationPublicSection } from "@/sections/donation/pages/DonationPublicSection";

export const metadata: Metadata = buildPublicMetadata({
  title: "Crowdfunding Kemakmuran Masjid",
  description:
    "Salurkan donasi dan infaq untuk pengadaan sarana ibadah, sanitasi ramah lansia, kafalah marbot, dan energi surya masjid di Kota Tangerang.",
  path: "/program/crowdfunding",
});

export default async function CrowdfundingPublicPage() {
  const [campaigns, verifiedDonations] = await Promise.all([
    getCachedActiveCampaigns(),
    getCachedVerifiedDonations(),
  ]);

  const breadcrumbSchema = buildBreadcrumbJsonLd([
    { name: "Beranda", path: "/" },
    { name: "Crowdfunding", path: "/program/crowdfunding" },
  ]);

  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      <DonationPublicSection
        campaigns={campaigns}
        verifiedDonations={verifiedDonations}
      />
    </>
  );
}
