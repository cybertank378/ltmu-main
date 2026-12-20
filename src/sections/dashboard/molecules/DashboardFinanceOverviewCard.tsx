"use client";

import {
  AlertCircle,
  ArrowDownLeft,
  ArrowUpRight,
  HeartHandshake,
  Wallet,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { DashboardSectionHeader } from "@/sections/dashboard/atoms/DashboardSectionHeader";
import type { CmsOverviewData } from "@/sections/dashboard/types/CmsOverviewTypes";
import { Button } from "@/shared-ui/components/Button";

interface DashboardFinanceOverviewCardProps {
  readonly finance: CmsOverviewData["finance"];
  readonly crowdfunding: CmsOverviewData["crowdfunding"];
  readonly canManageFinance: boolean;
}

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function DashboardFinanceOverviewCard({
  finance,
  crowdfunding,
  canManageFinance,
}: DashboardFinanceOverviewCardProps) {
  const router = useRouter();
  const totalFlow = finance.totalIncome + finance.totalExpense;
  const incomePercent =
    totalFlow > 0 ? Math.round((finance.totalIncome / totalFlow) * 100) : 50;
  const expensePercent = totalFlow > 0 ? 100 - incomePercent : 50;

  const crowdfundingPercent =
    crowdfunding.totalTargetAmount > 0
      ? Math.min(
          100,
          Math.round(
            (crowdfunding.totalCollectedAmount /
              crowdfunding.totalTargetAmount) *
              100,
          ),
        )
      : 0;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
      <DashboardSectionHeader
        title="Transparansi Kas & Crowdfunding Masjid"
        subtitle="Ringkasan saldo kas operasional, proporsi arus kas, serta capaian penggalangan dana."
        icon={Wallet}
        actionLabel={
          canManageFinance ? "Kelola Keuangan" : "Lihat Crowdfunding"
        }
        actionHref={
          canManageFinance ? "/dashboard/keuangan" : "/dashboard/crowdfunding"
        }
      />

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-ltmnu-200 bg-ltmnu-50/70 p-4">
          <p className="text-xs font-medium text-ltmnu-900">Saldo Kas Bersih</p>
          <p className="mt-1.5 font-mono text-xl font-bold text-ltmnu-950 tabular-nums">
            {formatRupiah(finance.balance)}
          </p>
          <p className="mt-1 text-[11px] text-ltmnu-800">
            {finance.transactionCount} transaksi tercatat
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-700">
            <ArrowDownLeft size={14} aria-hidden="true" />
            <span>Total Pemasukan</span>
          </div>
          <p className="mt-1.5 font-mono text-lg font-bold text-slate-950 tabular-nums">
            {formatRupiah(finance.totalIncome)}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            {totalFlow > 0
              ? `${incomePercent}% dari arus kas`
              : "Belum ada pemasukan"}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="flex items-center gap-1.5 text-xs font-medium text-rose-700">
            <ArrowUpRight size={14} aria-hidden="true" />
            <span>Total Pengeluaran</span>
          </div>
          <p className="mt-1.5 font-mono text-lg font-bold text-slate-950 tabular-nums">
            {formatRupiah(finance.totalExpense)}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            {totalFlow > 0
              ? `${expensePercent}% dari arus kas`
              : "Belum ada pengeluaran"}
          </p>
        </div>
      </div>

      {/* Proporsi Arus Kas */}
      <div className="mt-5 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-700">
            Proporsi Arus Kas Masuk vs Keluar
          </span>
          <span className="font-mono text-slate-500 tabular-nums">
            {totalFlow > 0
              ? `${incomePercent}% Masuk / ${expensePercent}% Keluar`
              : "Belum ada pergerakan kas"}
          </span>
        </div>
        <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="bg-ltmnu-700 transition-all"
            style={{ width: `${totalFlow > 0 ? incomePercent : 0}%` }}
          />
          <div
            className="bg-rose-400 transition-all"
            style={{ width: `${totalFlow > 0 ? expensePercent : 0}%` }}
          />
        </div>
      </div>

      {/* Capaian Crowdfunding */}
      <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <HeartHandshake
              size={16}
              className="text-amber-700"
              aria-hidden="true"
            />
            <span className="text-xs font-bold text-slate-900">
              Crowdfunding Kemakmuran Masjid ({crowdfunding.activeCampaigns}{" "}
              kampanye aktif)
            </span>
          </div>
          <span className="font-mono text-xs font-bold text-ltmnu-900 tabular-nums">
            {crowdfundingPercent}% tercapai
          </span>
        </div>

        <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full bg-amber-500 transition-all"
            style={{ width: `${crowdfundingPercent}%` }}
          />
        </div>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
          <span className="font-mono tabular-nums">
            Terkumpul: {formatRupiah(crowdfunding.totalCollectedAmount)}
          </span>
          <span className="font-mono tabular-nums">
            Target: {formatRupiah(crowdfunding.totalTargetAmount)}
          </span>
        </div>

        {crowdfunding.pendingDonationsCount > 0 ? (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5">
            <div className="flex items-center gap-2 text-xs font-medium text-amber-900">
              <AlertCircle size={15} className="shrink-0" aria-hidden="true" />
              <span>
                {crowdfunding.pendingDonationsCount} donasi (
                {formatRupiah(crowdfunding.pendingDonationsAmount)}) menunggu
                verifikasi bendahara.
              </span>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => router.push("/dashboard/crowdfunding")}
            >
              Verifikasi Sekarang
            </Button>
          </div>
        ) : null}
      </div>
    </section>
  );
}
