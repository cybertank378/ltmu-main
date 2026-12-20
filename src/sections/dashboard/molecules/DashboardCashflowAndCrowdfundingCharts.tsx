"use client";

import { HeartHandshake, Plus, TrendingUp } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ClientOnlyChartFrame } from "@/sections/dashboard/atoms/ClientOnlyChartFrame";
import { DashboardSectionHeader } from "@/sections/dashboard/atoms/DashboardSectionHeader";
import type {
  CampaignChartPoint,
  MonthlyCashflowPoint,
} from "@/sections/dashboard/types/CmsOverviewTypes";
import { Button } from "@/shared-ui/components/Button";

interface DashboardCashflowAndCrowdfundingChartsProps {
  readonly monthlyCashflow: readonly MonthlyCashflowPoint[];
  readonly campaignComparison: readonly CampaignChartPoint[];
  readonly canManageFinance: boolean;
}

function formatRupiahShort(value: number): string {
  if (value >= 1_000_000_000) {
    return `Rp ${(value / 1_000_000_000).toFixed(1)} M`;
  }
  if (value >= 1_000_000) {
    return `Rp ${(value / 1_000_000).toFixed(1)} jt`;
  }
  if (value >= 1_000) {
    return `Rp ${Math.round(value / 1_000)} rb`;
  }
  return `Rp ${value}`;
}

function formatRupiahFull(value: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function DashboardCashflowAndCrowdfundingCharts({
  monthlyCashflow,
  campaignComparison,
  canManageFinance,
}: DashboardCashflowAndCrowdfundingChartsProps) {
  const router = useRouter();
  const hasCashflowData = monthlyCashflow.some(
    (point) => point.income > 0 || point.expense > 0,
  );

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      {/* Area Chart: Tren Arus Kas 6 Bulan */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs xl:col-span-7">
        <DashboardSectionHeader
          title="Tren Arus Kas Masjid (6 Bulan Terakhir)"
          subtitle="Perbandingan grafik pemasukan dan pengeluaran buku kas secara bulanan."
          icon={TrendingUp}
          actionLabel={canManageFinance ? "Catat Transaksi" : undefined}
          actionHref={canManageFinance ? "/dashboard/keuangan" : undefined}
        />

        <div className="mt-5">
          <ClientOnlyChartFrame height={280}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={[...monthlyCashflow]}
                margin={{ top: 10, right: 16, left: 4, bottom: 0 }}
              >
                <defs>
                  <linearGradient
                    id="ltmnuIncomeGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor="#047857" stopOpacity={0.32} />
                    <stop offset="95%" stopColor="#047857" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient
                    id="ltmnuExpenseGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor="#e11d48" stopOpacity={0.24} />
                    <stop offset="95%" stopColor="#e11d48" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e2e8f0"
                />
                <XAxis
                  dataKey="monthLabel"
                  tick={{ fill: "#64748b", fontSize: 12 }}
                  axisLine={{ stroke: "#cbd5e1" }}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(val: number) => formatRupiahShort(val)}
                  tick={{ fill: "#64748b", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={76}
                />
                <Tooltip
                  formatter={(value) => formatRupiahFull(Number(value ?? 0))}
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                    fontSize: "12px",
                    boxShadow: "0 4px 12px rgba(15, 23, 42, 0.08)",
                  }}
                />
                <Legend
                  wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }}
                />
                <Area
                  type="monotone"
                  dataKey="income"
                  name="Pemasukan"
                  stroke="#047857"
                  strokeWidth={2.5}
                  fill="url(#ltmnuIncomeGradient)"
                />
                <Area
                  type="monotone"
                  dataKey="expense"
                  name="Pengeluaran"
                  stroke="#e11d48"
                  strokeWidth={2}
                  fill="url(#ltmnuExpenseGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </ClientOnlyChartFrame>

          {!hasCashflowData ? (
            <p className="mt-2 text-center text-xs text-slate-500">
              Belum ada transaksi keuangan tercatat — grafik akan terisi
              otomatis saat pemasukan atau pengeluaran dicatat.
            </p>
          ) : null}
        </div>
      </section>

      {/* Bar Chart: Perbandingan Capaian Crowdfunding */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs xl:col-span-5">
        <DashboardSectionHeader
          title="Capaian Crowdfunding per Kampanye"
          subtitle="Perbandingan dana terkumpul terhadap target penggalangan dana."
          icon={HeartHandshake}
          actionLabel="Kelola Kampanye"
          actionHref="/dashboard/crowdfunding"
        />

        {campaignComparison.length === 0 ? (
          <div className="mt-5 flex h-[280px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 text-center">
            <p className="text-sm font-semibold text-slate-800">
              Belum ada kampanye crowdfunding
            </p>
            <p className="mt-1 max-w-xs text-xs text-slate-500">
              Buat kampanye kemakmuran masjid untuk memantau grafik capaian
              donasi secara visual di sini.
            </p>
            <Button
              type="button"
              size="sm"
              leftIcon={Plus}
              onClick={() => router.push("/dashboard/crowdfunding")}
              className="mt-4"
            >
              Buat Kampanye
            </Button>
          </div>
        ) : (
          <div className="mt-5">
            <ClientOnlyChartFrame height={280}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={[...campaignComparison]}
                  layout="vertical"
                  margin={{ top: 4, right: 16, left: 8, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    horizontal={false}
                    stroke="#e2e8f0"
                  />
                  <XAxis
                    type="number"
                    tickFormatter={(val: number) => formatRupiahShort(val)}
                    tick={{ fill: "#64748b", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={110}
                    tick={{ fill: "#334155", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(value) => formatRupiahFull(Number(value ?? 0))}
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #e2e8f0",
                      fontSize: "12px",
                    }}
                  />
                  <Legend
                    wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }}
                  />
                  <Bar
                    dataKey="collected"
                    name="Terkumpul"
                    fill="#047857"
                    radius={[0, 6, 6, 0]}
                    barSize={14}
                  />
                  <Bar
                    dataKey="target"
                    name="Target"
                    fill="#f59e0b"
                    radius={[0, 6, 6, 0]}
                    barSize={14}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ClientOnlyChartFrame>
          </div>
        )}
      </section>
    </div>
  );
}
