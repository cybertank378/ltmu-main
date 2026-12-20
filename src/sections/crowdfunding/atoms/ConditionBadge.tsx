import type { GoodsCondition } from "@/modules/crowdfunding/domain/dto/CrowdfundingDTO";

interface ConditionBadgeProps {
  readonly condition: GoodsCondition;
}

const CONDITION_LABELS: Readonly<
  Record<GoodsCondition, { label: string; className: string }>
> = {
  NEW: {
    label: "Baru",
    className: "border-emerald-200 bg-emerald-50 text-emerald-900",
  },
  LIKE_NEW: {
    label: "Seperti Baru",
    className: "border-teal-200 bg-teal-50 text-teal-900",
  },
  GOOD: {
    label: "Layak Pakai",
    className: "border-slate-200 bg-slate-100 text-slate-800",
  },
  FAIR: {
    label: "Perlu Perawatan Ringan",
    className: "border-amber-200 bg-amber-50 text-amber-900",
  },
};

export function ConditionBadge({ condition }: ConditionBadgeProps) {
  const style = CONDITION_LABELS[condition];
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${style.className}`}
    >
      {style.label}
    </span>
  );
}
