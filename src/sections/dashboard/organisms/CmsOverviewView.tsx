"use client";

import {
  CalendarRange,
  ExternalLink,
  FileText,
  HeartHandshake,
  Images,
  Mail,
  ShieldCheck,
  Users,
  Wallet,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { DashboardKpiCard } from "@/sections/dashboard/atoms/DashboardKpiCard";
import { DashboardCashflowAndCrowdfundingCharts } from "@/sections/dashboard/molecules/DashboardCashflowAndCrowdfundingCharts";
import { DashboardFinanceOverviewCard } from "@/sections/dashboard/molecules/DashboardFinanceOverviewCard";
import { DashboardProgramAndContentCharts } from "@/sections/dashboard/molecules/DashboardProgramAndContentCharts";
import { DashboardProgramsAndInboxCard } from "@/sections/dashboard/molecules/DashboardProgramsAndInboxCard";
import { DashboardQuickActionsCard } from "@/sections/dashboard/molecules/DashboardQuickActionsCard";
import { DashboardRecentContentAndAuditCard } from "@/sections/dashboard/molecules/DashboardRecentContentAndAuditCard";
import { AdminDashboardControls } from "@/sections/dashboard/organisms/AdminDashboardControls";
import type { CmsOverviewData } from "@/sections/dashboard/types/CmsOverviewTypes";
import { Button } from "@/shared-ui/components/Button";

interface CmsOverviewViewProps {
  readonly data: CmsOverviewData;
}

function formatRupiahCompact(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function CmsOverviewView({ data }: CmsOverviewViewProps) {
  const router = useRouter();
  const canManageFinance =
    data.actorRole === "SUPER_ADMIN" || data.actorRole === "ADMIN_LTMNU";
  const canViewAudit = data.actorRole === "SUPER_ADMIN";

  return (
    <div className="space-y-6">
      {/* Executive Welcome & Action Bar */}
      <section className="rounded-2xl border border-ltmnu-200 bg-gradient-to-r from-ltmnu-950 via-ltmnu-900 to-ltmnu-800 p-6 text-white shadow-xs">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold text-amber-200">
              <ShieldCheck size={13} aria-hidden="true" />
              <span>SSO Terhubung · Role {data.actorRole}</span>
            </div>
            <h1 className="font-serif text-2xl font-bold tracking-tight text-white">
              Dashboard Ringkasan CMS LTMNU
            </h1>
            <p className="max-w-2xl text-sm text-ltmnu-100">
              Selamat datang,{" "}
              <span className="font-semibold text-white">
                {data.actorEmail}
              </span>
              . Pantau kinerja program kemakmuran masjid, arus kas transparan,
              donasi crowdfunding, dan publikasi portal Kota Tangerang secara
              real-time.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="md"
              rightIcon={ExternalLink}
              onClick={() => router.push("/")}
              className="border-white/30 bg-white/10 text-white hover:bg-white/20"
            >
              Lihat Portal Publik
            </Button>
            <AdminDashboardControls
              canRevalidate={data.actorRole === "SUPER_ADMIN"}
            />
          </div>
        </div>
      </section>

      {/* Row 1: Primary Operational & Financial KPIs */}
      <section aria-label="Ringkasan Keuangan dan Operasional">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <DashboardKpiCard
            label="Saldo Kas Transparansi"
            value={formatRupiahCompact(data.finance.balance)}
            subtitle={`${data.finance.transactionCount} transaksi tercatat di buku kas`}
            icon={Wallet}
            tone="emerald"
            href={canManageFinance ? "/dashboard/keuangan" : undefined}
            badgeText={canManageFinance ? "Terbuka Publik" : "Read-Only"}
          />

          <DashboardKpiCard
            label="Dana Crowdfunding Terkumpul"
            value={formatRupiahCompact(data.crowdfunding.totalCollectedAmount)}
            subtitle={`${data.crowdfunding.activeCampaigns} aktif dari ${data.crowdfunding.totalCampaigns} kampanye masjid`}
            icon={HeartHandshake}
            tone="amber"
            href="/dashboard/crowdfunding"
            badgeText={
              data.crowdfunding.pendingDonationsCount > 0
                ? `${data.crowdfunding.pendingDonationsCount} Pending`
                : "Terverifikasi"
            }
          />

          <DashboardKpiCard
            label="Program Prioritas & Agenda"
            value={`${data.contentStats.totalPrograms} Program`}
            subtitle={`${data.contentStats.ongoingPrograms} berjalan · ${data.contentStats.totalAgendas} agenda terjadwal`}
            icon={CalendarRange}
            tone="sky"
            href="/dashboard/program"
            badgeText="13 Kecamatan"
          />

          <DashboardKpiCard
            label="Pesan & Pendaftaran Takmir"
            value={String(data.contentStats.unreadContacts)}
            subtitle={`Belum dibaca dari ${data.contentStats.totalContacts} total pesan masuk`}
            icon={Mail}
            tone={data.contentStats.unreadContacts > 0 ? "rose" : "slate"}
            href="/dashboard/kotak-masuk"
            badgeText={
              data.contentStats.unreadContacts > 0
                ? "Perlu Tindak Lanjut"
                : "Terkendali"
            }
          />
        </div>
      </section>

      {/* Row 2: Visual Analytics — Cashflow Area Chart & Crowdfunding Bar Chart */}
      <DashboardCashflowAndCrowdfundingCharts
        monthlyCashflow={data.charts.monthlyCashflow}
        campaignComparison={data.charts.campaignComparison}
        canManageFinance={canManageFinance}
      />

      {/* Row 3: Visual Analytics — Program Status Donut & Content Ecosystem Bar Chart */}
      <DashboardProgramAndContentCharts
        programStatusDistribution={data.charts.programStatusDistribution}
        ecosystemContentBreakdown={data.charts.ecosystemContentBreakdown}
      />

      {/* Row 4: Secondary Content & Organization KPIs */}
      <section aria-label="Ringkasan Konten dan Kelembagaan">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <DashboardKpiCard
            label="Hero Slider Serambi"
            value={`${data.contentStats.activeHeroSlides}/${data.contentStats.totalHeroSlides}`}
            subtitle="Slide aktif tampil di halaman utama"
            icon={Images}
            tone="emerald"
            href="/dashboard/hero"
          />

          <DashboardKpiCard
            label="Struktur Pengurus LTMNU"
            value={String(data.contentStats.activeBoardMembers)}
            subtitle={`Aktif dari ${data.contentStats.totalBoardMembers} data pengurus`}
            icon={Users}
            tone="slate"
            href="/dashboard/profil"
          />

          <DashboardKpiCard
            label="Publikasi Berita & Khutbah"
            value={String(data.contentStats.publishedPosts)}
            subtitle={`Tayang publik · ${data.contentStats.draftPosts} masih draft`}
            icon={FileText}
            tone="sky"
            href="/dashboard/publikasi"
          />

          <DashboardKpiCard
            label="Galeri Dokumentasi Kegiatan"
            value={String(data.contentStats.galleryItems)}
            subtitle="Foto teroptimasi WebP siap tampil di Lightbox"
            icon={Images}
            tone="amber"
            href="/dashboard/publikasi"
          />
        </div>
      </section>

      {/* Row 3: Financial Overview (7 cols) + Portal Readiness Checklist (5 cols) */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <DashboardFinanceOverviewCard
            finance={data.finance}
            crowdfunding={data.crowdfunding}
            canManageFinance={canManageFinance}
          />
        </div>
        <div className="xl:col-span-5">
          <DashboardQuickActionsCard checklist={data.readinessChecklist} />
        </div>
      </div>

      {/* Row 4: Priority Programs & Recent Inbox */}
      <DashboardProgramsAndInboxCard
        programs={data.recentPrograms}
        inbox={data.recentInbox}
      />

      {/* Row 5: Recent Publications & Audit Log */}
      <DashboardRecentContentAndAuditCard
        posts={data.recentPosts}
        auditLogs={data.recentAuditLogs}
        canViewAudit={canViewAudit}
      />
    </div>
  );
}
