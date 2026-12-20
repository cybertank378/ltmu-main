"use client";

import { useRouter } from "next/navigation";
import { usePublicationsApi } from "@/modules/publications/presentation/hooks/usePublicationsApi";
import { DashboardHeroCard } from "@/sections/dashboard/atoms/DashboardHeroCard";
import { DashboardStatsGrid } from "@/sections/dashboard/molecules/DashboardStatsGrid";
import { Button } from "@/shared-ui/components/Button";
import { Card } from "@/shared-ui/components/Card";

interface AdminLtmnuDashboardViewProps {
  readonly adminName: string;
}

export function AdminLtmnuDashboardView({
  adminName,
}: AdminLtmnuDashboardViewProps) {
  const router = useRouter();
  const { isLoading, downloadDirectoryCsv } = usePublicationsApi();

  return (
    <div className="space-y-6">
      <DashboardHeroCard
        eyebrow="Admin LTMNU Kota Tangerang"
        title="Editorial CMS & Moderasi Bursa Hibah"
        subtitle={`Halo ${adminName}, kelola publikasi berita LTMNU, verifikasi direktori masjid, dan pengawasan hibah barang antar-masjid.`}
        badgeLabel="Editorial & Moderasi"
        badgeTone="emerald"
      />

      <DashboardStatsGrid
        columns={3}
        items={[
          {
            label: "Alur Publikasi",
            value: "Draft → Published",
            helper: "Soft delete & restore aktif",
          },
          {
            label: "Standar Penilaian",
            value: "56 Fasilitas / 28 Indikator",
            helper: "Idarah, Imarah, Riayah, Digitalisasi",
          },
          {
            label: "Bursa Hibah Barang",
            value: "Optimistic Locking",
            helper: "Anti race-condition stok barang",
          },
        ]}
      />

      <Card>
        <h2 className="text-base font-semibold text-slate-900">
          Operasional Harian Admin LTMNU
        </h2>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <Button onClick={() => router.push("/dashboard/publications")}>
            Kelola Daftar Publikasi
          </Button>
          <Button
            variant="secondary"
            disabled={isLoading}
            onClick={() => void downloadDirectoryCsv()}
          >
            {isLoading
              ? "Menyiapkan CSV..."
              : "Unduh Rekap Direktori (CSV UTF-8)"}
          </Button>
        </div>
      </Card>
    </div>
  );
}
