"use client";

import type { LucideIcon } from "lucide-react";
import { ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/shared-ui/components/Button";

export interface DashboardSectionHeaderProps {
  readonly title: string;
  readonly subtitle: string;
  readonly icon: LucideIcon;
  readonly actionLabel?: string;
  readonly actionHref?: string;
}

export function DashboardSectionHeader({
  title,
  subtitle,
  icon: Icon,
  actionLabel,
  actionHref,
}: DashboardSectionHeaderProps) {
  const router = useRouter();

  return (
    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-ltmnu-200 bg-ltmnu-50 text-ltmnu-800">
          <Icon size={17} aria-hidden="true" />
        </div>
        <div>
          <h2 className="font-serif text-base font-bold text-slate-950">
            {title}
          </h2>
          <p className="text-xs text-slate-500">{subtitle}</p>
        </div>
      </div>

      {actionLabel && actionHref ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          rightIcon={ArrowRight}
          onClick={() => router.push(actionHref)}
        >
          {actionLabel}
        </Button>
      ) : null}
    </div>
  );
}
