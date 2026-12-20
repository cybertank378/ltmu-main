import type { PublicDashboardSummaryDTO } from "@/modules/publications/application/services/PublicPortalService";

interface DirectorySummaryBarProps {
  readonly summary: PublicDashboardSummaryDTO;
}

export function DirectorySummaryBar({ summary }: DirectorySummaryBarProps) {
  const metrics = [
    { label: "Kecamatan", value: summary.totalDistricts },
    { label: "Kelurahan", value: summary.totalVillages },
    { label: "Masjid Terdata", value: summary.totalMasjids },
    { label: "Mushola Terdata", value: summary.totalMusholas },
    { label: "Standar Fasilitas", value: summary.totalFacilitiesMaster },
    { label: "Indikator Penilaian", value: summary.totalIndicatorsMaster },
  ];

  return (
    <section
      aria-label="Ringkasan Data LTMNU Kota Tangerang"
      className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6"
    >
      {metrics.map((metric) => (
        <div
          key={metric.label}
          className="rounded-xl border border-slate-200 bg-white px-4 py-4"
        >
          <p className="text-2xl font-bold tracking-tight text-emerald-950">
            {metric.value}
          </p>
          <p className="mt-1 text-xs font-medium text-slate-600">
            {metric.label}
          </p>
        </div>
      ))}
    </section>
  );
}
