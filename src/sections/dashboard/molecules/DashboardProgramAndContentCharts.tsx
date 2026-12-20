"use client";

import { BarChart3, PieChart as PieChartIcon } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ClientOnlyChartFrame } from "@/sections/dashboard/atoms/ClientOnlyChartFrame";
import { DashboardSectionHeader } from "@/sections/dashboard/atoms/DashboardSectionHeader";
import type {
  EcosystemContentPoint,
  ProgramStatusSlice,
} from "@/sections/dashboard/types/CmsOverviewTypes";

interface DashboardProgramAndContentChartsProps {
  readonly programStatusDistribution: readonly ProgramStatusSlice[];
  readonly ecosystemContentBreakdown: readonly EcosystemContentPoint[];
}

export function DashboardProgramAndContentCharts({
  programStatusDistribution,
  ecosystemContentBreakdown,
}: DashboardProgramAndContentChartsProps) {
  const totalPrograms = programStatusDistribution.reduce(
    (sum, item) => sum + item.count,
    0,
  );
  const activeSlices = programStatusDistribution.filter(
    (item) => item.count > 0,
  );
  const pieData =
    activeSlices.length > 0
      ? [...activeSlices]
      : [{ label: "Belum Ada Program", count: 1, color: "#e2e8f0" }];

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      {/* Donut Chart: Distribusi Status Program Prioritas */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs xl:col-span-5">
        <DashboardSectionHeader
          title="Distribusi Status Program"
          subtitle="Proporsi program prioritas berjalan, akan datang, dan selesai."
          icon={PieChartIcon}
          actionLabel="Kelola Program"
          actionHref="/dashboard/program"
        />

        <div className="relative mt-4">
          <ClientOnlyChartFrame height={230}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="count"
                  nameKey="label"
                  cx="50%"
                  cy="50%"
                  innerRadius={62}
                  outerRadius={90}
                  paddingAngle={activeSlices.length > 1 ? 3 : 0}
                  stroke="none"
                >
                  {pieData.map((entry) => (
                    <Cell key={entry.label} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) =>
                    totalPrograms > 0
                      ? `${Number(value ?? 0)} program`
                      : "0 program"
                  }
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                    fontSize: "12px",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </ClientOnlyChartFrame>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-mono text-2xl font-bold text-slate-950 tabular-nums">
              {totalPrograms}
            </span>
            <span className="text-[11px] font-medium text-slate-500">
              Total Program
            </span>
          </div>
        </div>

        <div className="mt-2 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3">
          {programStatusDistribution.map((item) => (
            <div
              key={item.label}
              className="flex flex-col items-center rounded-lg bg-slate-50 px-2 py-2 text-center"
            >
              <div className="flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: item.color }}
                  aria-hidden="true"
                />
                <span className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                  {item.count}
                </span>
              </div>
              <span className="mt-0.5 text-[11px] text-slate-500">
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Bar Chart: Statistik Konten & Ekosistem Portal */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs xl:col-span-7">
        <DashboardSectionHeader
          title="Statistik Konten & Publikasi Ekosistem"
          subtitle="Sebaran jumlah data aktif pada seluruh modul publikasi dan kelembagaan."
          icon={BarChart3}
          actionLabel="Kelola Publikasi"
          actionHref="/dashboard/publikasi"
        />

        <div className="mt-5">
          <ClientOnlyChartFrame height={280}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={[...ecosystemContentBreakdown]}
                margin={{ top: 10, right: 16, left: -12, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e2e8f0"
                />
                <XAxis
                  dataKey="category"
                  tick={{ fill: "#475569", fontSize: 12 }}
                  axisLine={{ stroke: "#cbd5e1" }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: "#64748b", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value) => `${Number(value ?? 0)} item`}
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                    fontSize: "12px",
                  }}
                />
                <Bar
                  dataKey="total"
                  name="Jumlah Data"
                  fill="#047857"
                  radius={[8, 8, 0, 0]}
                  maxBarSize={44}
                />
              </BarChart>
            </ResponsiveContainer>
          </ClientOnlyChartFrame>
        </div>
      </section>
    </div>
  );
}
