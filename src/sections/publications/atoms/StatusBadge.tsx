import type { PublicationStatus } from "@/modules/publications/domain/dto/PublicationDTO";

interface StatusBadgeProps {
  readonly status: PublicationStatus;
}

const STATUS_STYLE_MAP: Readonly<
  Record<PublicationStatus, { label: string; className: string }>
> = {
  PUBLISHED: {
    label: "Terbit",
    className: "border-emerald-200 bg-emerald-50 text-emerald-900",
  },
  REVIEW: {
    label: "Tinjauan",
    className: "border-amber-200 bg-amber-50 text-amber-900",
  },
  DRAFT: {
    label: "Draf",
    className: "border-slate-200 bg-slate-100 text-slate-700",
  },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = STATUS_STYLE_MAP[status];
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-wide ${config.className}`}
    >
      {config.label}
    </span>
  );
}
