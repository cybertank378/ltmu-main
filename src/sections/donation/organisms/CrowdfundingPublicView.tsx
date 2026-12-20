"use client";

import { Clock, HandHeart, HeartHandshake } from "lucide-react";
import { useState } from "react";
import { formatRupiah } from "@/core/utils/Money";
import type {
  CrowdfundingCampaignRecord,
  DonationRecord,
} from "@/modules/donation/domain/interfaces/DonationInterfaces";
import { DonationModal } from "@/sections/donation/molecules/DonationModal";
import { Button } from "@/shared-ui/components/Button";

interface CrowdfundingPublicViewProps {
  readonly campaigns: readonly CrowdfundingCampaignRecord[];
  readonly verifiedDonations: readonly DonationRecord[];
}

function getDaysRemaining(endDate: Date): number {
  const diffMs = new Date(endDate).getTime() - Date.now();
  return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}

export function CrowdfundingPublicView({
  campaigns,
  verifiedDonations,
}: CrowdfundingPublicViewProps) {
  const [selectedCampaign, setSelectedCampaign] =
    useState<CrowdfundingCampaignRecord | null>(null);

  return (
    <div className="space-y-14">
      <section aria-labelledby="campaigns-list-heading" className="space-y-6">
        <h2
          id="campaigns-list-heading"
          className="font-serif text-2xl font-bold tracking-tight text-slate-950"
        >
          Kampanye Aktif Kemakmuran Masjid
        </h2>

        {campaigns.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">
            Belum ada kampanye crowdfunding aktif saat ini.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {campaigns.map((campaign) => {
              const percent =
                campaign.targetAmount > 0
                  ? Math.min(
                      100,
                      Math.round(
                        (campaign.collectedAmount / campaign.targetAmount) *
                          100,
                      ),
                    )
                  : 0;
              const daysLeft = getDaysRemaining(campaign.endDate);

              return (
                <article
                  key={campaign.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-md bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                        {campaign.category}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700">
                        <Clock size={13} aria-hidden="true" />
                        {daysLeft} hari lagi
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-slate-950">
                      {campaign.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-slate-600">
                      {campaign.summary}
                    </p>

                    <div className="space-y-1.5 pt-2">
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-emerald-700 transition-all"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                      <div className="flex items-baseline justify-between text-xs">
                        <span className="font-bold text-emerald-900">
                          {formatRupiah(campaign.collectedAmount)}
                        </span>
                        <span className="text-slate-500">
                          Target {formatRupiah(campaign.targetAmount)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 border-t border-slate-100 pt-4">
                    <Button
                      type="button"
                      fullWidth
                      leftIcon={HandHeart}
                      onClick={() => setSelectedCampaign(campaign)}
                    >
                      Salurkan Infaq Sekarang
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section aria-labelledby="recent-donors-heading" className="space-y-4">
        <div className="flex items-center gap-2">
          <HeartHandshake
            size={20}
            className="text-emerald-800"
            aria-hidden="true"
          />
          <h2
            id="recent-donors-heading"
            className="font-serif text-xl font-bold text-slate-950"
          >
            Donatur Terverifikasi Terbaru
          </h2>
        </div>

        {verifiedDonations.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">
            Jadilah muhsinin pertama yang berkontribusi pada kampanye ini.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {verifiedDonations.map((donation) => (
              <article
                key={donation.id}
                className="rounded-xl border border-slate-200 bg-white p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-slate-950">
                    {donation.isAnonymous ? "Hamba Allah" : donation.donorName}
                  </p>
                  <span className="font-mono text-xs font-bold text-emerald-800">
                    {formatRupiah(donation.amount)}
                  </span>
                </div>
                {donation.campaignTitle ? (
                  <p className="mt-0.5 text-[11px] font-medium text-slate-500">
                    {donation.campaignTitle}
                  </p>
                ) : null}
                {donation.prayer ? (
                  <p className="mt-2 rounded-lg bg-slate-50 p-2.5 text-xs italic text-slate-600">
                    &ldquo;{donation.prayer}&rdquo;
                  </p>
                ) : null}
              </article>
            ))}
          </div>
        )}
      </section>

      {selectedCampaign ? (
        <DonationModal
          campaign={selectedCampaign}
          onClose={() => setSelectedCampaign(null)}
        />
      ) : null}
    </div>
  );
}
