"use client";

import type { LucideIcon } from "lucide-react";
import { ArrowUpRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/shared-ui/components/Button";

export type KpiTone = "emerald" | "amber" | "sky" | "rose" | "slate";

export interface DashboardKpiCardProps {
  readonly label: string;
  readonly value: string;
  readonly subtitle: string;
  readonly icon: LucideIcon;
  readonly tone?: KpiTone;
  readonly href?: string;
  readonly badgeText?: string;
}

const TONE_STYLES: Readonly<
  Record<KpiTone, { readonly iconBg: string; readonly badge: string }>
> = {
  emerald: {
    iconBg: "bg-ltmnu-50 text-ltmnu-800 border-ltmnu-200",
    badge: "bg-ltmnu-50 text-ltmnu-900 border-ltmnu-200",
  },
  amber: {
    iconBg: "bg-amber-50 text-amber-800 border-amber-200",
    badge: "bg-amber-50 text-amber-900 border-amber-200",
  },
  sky: {
    iconBg: "bg-sky-50 text-sky-800 border-sky-200",
    badge: "bg-sky-50 text-sky-900 border-sky-200",
  },
  rose: {
    iconBg: "bg-rose-50 text-rose-700 border-rose-200",
    badge: "bg-rose-50 text-rose-800 border-rose-200",
  },
  slate: {
    iconBg: "bg-slate-100 text-slate-700 border-slate-200",
    badge: "bg-slate-100 text-slate-700 border-slate-200",
  },
};

export function DashboardKpiCard({
  label,
  value,
  subtitle,
  icon: Icon,
  tone = "emerald",
  href,
  badgeText,
}: DashboardKpiCardProps) {
  const router = useRouter();
  const styles = TONE_STYLES[tone];

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-colors hover:border-ltmnu-300">
      <div className="flex items-start justify-between gap-3">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${styles.iconBg}`}
        >
          <Icon size={18} aria-hidden="true" />
        </div>
        {badgeText ? (
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${styles.badge}`}
          >
            {badgeText}
          </span>
        ) : null}
      </div>

      <div className="mt-4">
        <p className="text-xs font-medium text-slate-500">{label}</p>
        <p className="mt-1 font-mono text-2xl font-bold tracking-tight text-slate-950 tabular-nums">
          {value}
        </p>
        <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
      </div>

      {href ? (
        <div className="mt-4 border-t border-slate-100 pt-3">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            rightIcon={ArrowUpRight}
            onClick={() => router.push(href)}
            className="h-auto px-0 py-0 text-xs font-semibold text-ltmnu-800 hover:bg-transparent hover:text-ltmnu-950"
          >
            Buka Modul
          </Button>
        </div>
      ) : null}
    </article>
  );
}
