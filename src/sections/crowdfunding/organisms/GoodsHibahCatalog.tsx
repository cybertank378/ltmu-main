"use client";

import { useState } from "react";
import type {
  CampaignDTO,
  CampaignItemDTO,
} from "@/modules/crowdfunding/domain/dto/CrowdfundingDTO";
import { GoodsOfferCard } from "@/sections/crowdfunding/molecules/GoodsOfferCard";
import { GoodsClaimForm } from "@/sections/crowdfunding/organisms/GoodsClaimForm";

interface GoodsHibahCatalogProps {
  readonly campaigns: readonly CampaignDTO[];
  readonly requesterMasjidId: string;
}

export function GoodsHibahCatalog({
  campaigns,
  requesterMasjidId,
}: GoodsHibahCatalogProps) {
  const [selectedItem, setSelectedItem] = useState<CampaignItemDTO | null>(
    null,
  );

  const flatOffers = campaigns.flatMap((campaign) =>
    campaign.items.map((item) => ({
      campaignTitle: campaign.title,
      item,
    })),
  );

  return (
    <section aria-labelledby="hibah-catalog-heading" className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
          Bursa Hibah Antar-Masjid
        </p>
        <h2
          id="hibah-catalog-heading"
          className="mt-1 text-2xl font-bold tracking-tight text-slate-900"
        >
          Katalog Hibah Barang Masjid &amp; Mushola
        </h2>
      </div>

      {selectedItem ? (
        <GoodsClaimForm
          item={selectedItem}
          requesterMasjidId={requesterMasjidId}
          onCancel={() => setSelectedItem(null)}
          onSuccess={() => setSelectedItem(null)}
        />
      ) : null}

      {flatOffers.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center">
          <p className="text-sm font-medium text-slate-700">
            Belum ada penawaran hibah barang yang aktif saat ini.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {flatOffers.map(({ campaignTitle, item }) => (
            <GoodsOfferCard
              key={item.id}
              campaignTitle={campaignTitle}
              item={item}
              onSelectClaim={(chosen) => setSelectedItem(chosen)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
