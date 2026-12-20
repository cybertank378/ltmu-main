import type {
  CrowdfundingCampaignRecord,
  DonationRecord,
} from "@/modules/donation/domain/interfaces/DonationInterfaces";
import { CrowdfundingPublicView } from "@/sections/donation/organisms/CrowdfundingPublicView";
import { Breadcrumb } from "@/sections/landing/molecules/Breadcrumb";

interface DonationPublicSectionProps {
  readonly campaigns: readonly CrowdfundingCampaignRecord[];
  readonly verifiedDonations: readonly DonationRecord[];
}

export function DonationPublicSection({
  campaigns,
  verifiedDonations,
}: DonationPublicSectionProps) {
  return (
    <main className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
      <div className="space-y-4">
        <Breadcrumb
          items={[
            { label: "Program" },
            { label: "Crowdfunding Kemakmuran Masjid" },
          ]}
        />
        <div className="max-w-3xl space-y-2">
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-800">
            Gotong Royong Umat
          </p>
          <h1 className="font-serif text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Crowdfunding Kemakmuran Masjid Kota Tangerang
          </h1>
          <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
            Setiap donasi yang terverifikasi Bendahara LTMNU langsung tercatat
            otomatis pada Buku Kas Transparansi Keuangan Masjid.
          </p>
        </div>
      </div>

      <CrowdfundingPublicView
        campaigns={campaigns}
        verifiedDonations={verifiedDonations}
      />
    </main>
  );
}
