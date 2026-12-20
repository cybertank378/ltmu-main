"use client";

import {
  ArrowRight,
  CheckCircle2,
  CircleDashed,
  Compass,
  Plus,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { DashboardSectionHeader } from "@/sections/dashboard/atoms/DashboardSectionHeader";
import type { DashboardReadinessItem } from "@/sections/dashboard/types/CmsOverviewTypes";
import { Button } from "@/shared-ui/components/Button";

interface DashboardQuickActionsCardProps {
  readonly checklist: readonly DashboardReadinessItem[];
}

export function DashboardQuickActionsCard({
  checklist,
}: DashboardQuickActionsCardProps) {
  const router = useRouter();
  const completedCount = checklist.filter((item) => item.completed).length;
  const readinessPercent =
    checklist.length > 0
      ? Math.round((completedCount / checklist.length) * 100)
      : 0;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
      <DashboardSectionHeader
        title="Kesiapan Konten Portal Publik"
        subtitle="Pantau kelengkapan modul utama agar halaman publik tampil optimal bagi jamaah."
        icon={Compass}
      />

      <div className="mt-4">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-700">
            Progres Kelengkapan Konten
          </span>
          <span className="font-mono font-bold text-ltmnu-900 tabular-nums">
            {completedCount}/{checklist.length} modul ({readinessPercent}%)
          </span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-ltmnu-700 transition-all"
            style={{ width: `${readinessPercent}%` }}
          />
        </div>
      </div>

      <ul className="mt-4 space-y-2.5">
        {checklist.map((item) => (
          <li
            key={item.key}
            className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5"
          >
            <div className="flex min-w-0 items-start gap-2.5">
              {item.completed ? (
                <CheckCircle2
                  size={16}
                  className="mt-0.5 shrink-0 text-ltmnu-700"
                  aria-hidden="true"
                />
              ) : (
                <CircleDashed
                  size={16}
                  className="mt-0.5 shrink-0 text-amber-600"
                  aria-hidden="true"
                />
              )}
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-slate-900">
                  {item.label}
                </p>
                <p className="truncate text-[11px] text-slate-500">
                  {item.description}
                </p>
              </div>
            </div>

            <Button
              type="button"
              size="sm"
              variant={item.completed ? "ghost" : "outline"}
              rightIcon={item.completed ? ArrowRight : Plus}
              onClick={() => router.push(item.href)}
              className="shrink-0 text-xs"
            >
              {item.completed ? "Edit" : "Isi"}
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}
