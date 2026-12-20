import type { CampaignItemDTO } from "@/modules/crowdfunding/domain/dto/CrowdfundingDTO";
import { ConditionBadge } from "@/sections/crowdfunding/atoms/ConditionBadge";
import { Button } from "@/shared-ui/components/Button";

interface GoodsOfferCardProps {
  readonly campaignTitle: string;
  readonly item: CampaignItemDTO;
  readonly onSelectClaim?: (item: CampaignItemDTO) => void;
}

export function GoodsOfferCard({
  campaignTitle,
  item,
  onSelectClaim,
}: GoodsOfferCardProps) {
  const isOutOfStock = item.qtyAvailable <= 0;

  return (
    <article className="flex h-full flex-col justify-between rounded-xl border border-slate-200 bg-white p-5">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
            {item.category}
          </span>
          <ConditionBadge condition={item.condition} />
        </div>
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            {item.itemName}
          </h3>
          <p className="mt-1 text-xs text-slate-600">{campaignTitle}</p>
        </div>
        <div className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-700">
          Stok tersedia:{" "}
          <strong className="font-semibold text-slate-900">
            {item.qtyAvailable} / {item.qtyTotal} {item.unit}
          </strong>
        </div>
      </div>

      <div className="mt-5 pt-2">
        <Button
          type="button"
          fullWidth
          disabled={isOutOfStock}
          onClick={() => onSelectClaim?.(item)}
        >
          {isOutOfStock ? "Stok Habis" : "Ajukan Klaim Hibah"}
        </Button>
      </div>
    </article>
  );
}
