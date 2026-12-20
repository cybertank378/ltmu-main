"use client";

import { useRouter } from "next/navigation";
import { usePublicationsApi } from "@/modules/publications/presentation/hooks/usePublicationsApi";
import { DashboardHeroCard } from "@/sections/dashboard/atoms/DashboardHeroCard";
import { DashboardStatsGrid } from "@/sections/dashboard/molecules/DashboardStatsGrid";
import { Button } from "@/shared-ui/components/Button";
import { Card } from "@/shared-ui/components/Card";

interface SuperAdminDashboardViewProps {
  readonly adminName: string;
}

export function SuperAdminDashboardView({
  adminName,
}: SuperAdminDashboardViewProps) {
  const router = useRouter();
  const { isLoading, downloadDirectoryCsv } = usePublicationsApi();

  return (
    <div className="space-y-6">
      <DashboardHeroCard
        eyebrow="SuperAdmin LTMNU"
        title="Kendali Ekosistem & Multi-Tenant Kota Tangerang"
        subtitle={`Selamat datang, ${adminName}. Pantau direktori 13 kecamatan, keamanan ISO 27001, dan aktivasi subdomain Premium.`}
        badgeLabel="Akses Global"
        badgeTone="emerald"
      />

      <DashboardStatsGrid
        columns={4}
        items={[
          {
            label: "Wilayah Cakupan",
            value: "13 Kec / 104 Kel",
            helper: "Master data Kota Tangerang",
          },
          {
            label: "Keamanan SSO",
            value: "ISO 27001",
            helper: "Shared cookie .ltmnukotatangerang.com",
          },
          {
            label: "Modul Publik",
            value: "CMS & Direktori",
            helper: "Cache Components aktif",
          },
          {
            label: "Tenant Subdomain",
            value: "Wildcard TLS",
            helper: "*.ltmnukotatangerang.com",
          },
        ]}
      />

      <Card>
        <h2 className="text-base font-semibold text-slate-900">
          Pintasan Administrasi Sistem
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Button
            variant="secondary"
            fullWidth
            onClick={() => router.push("/dashboard/directory")}
          >
            Kelola Direktori Masjid
          </Button>
          <Button
            variant="secondary"
            fullWidth
            disabled={isLoading}
            onClick={() => void downloadDirectoryCsv()}
          >
            {isLoading ? "Menyiapkan CSV..." : "Ekspor CSV Direktori"}
          </Button>
          <Button
            fullWidth
            onClick={() => router.push("/dashboard/crowdfunding")}
          >
            Monitor Hybrid Crowdfunding
          </Button>
        </div>
      </Card>
    </div>
  );
}
