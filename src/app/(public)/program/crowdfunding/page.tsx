import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  getCachedActiveCampaigns,
  getCachedVerifiedDonations,
} from "@/libs/publicCachedQueries";
import { DonationPublicSection } from "@/sections/donation/pages/DonationPublicSection";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Crowdfunding Kemakmuran Masjid",
    description:
      "Salurkan donasi dan infaq untuk pengadaan sarana ibadah, sanitasi ramah lansia, kafalah marbot, dan energi surya masjid di Kota Tangerang.",
    alternates: { canonical: "/program/crowdfunding" },
    openGraph: {
      title: "Crowdfunding Kemakmuran Masjid | LTMNU Kota Tangerang",
      description:
        "Salurkan donasi dan infaq untuk pengadaan sarana ibadah, sanitasi ramah lansia, kafalah marbot, dan energi surya masjid di Kota Tangerang.",
      url: "https://www.ltmnukotatangerang.com/program/crowdfunding",
    },
  };
}

export default async function CrowdfundingPublicPage() {
  const [campaigns, verifiedDonations] = await Promise.all([
    getCachedActiveCampaigns(),
    getCachedVerifiedDonations(),
  ]);

  const breadcrumbSchema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Beranda",
        item: "https://www.ltmnukotatangerang.com",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Crowdfunding",
        item: "https://www.ltmnukotatangerang.com/program/crowdfunding",
      },
    ],
  };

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
