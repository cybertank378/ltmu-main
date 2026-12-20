import { DirectoryHeroCard } from "@/sections/directory/atoms/DirectoryHeroCard";

export interface DirectorySummary {
  readonly totalDistricts: number;
  readonly totalVillages: number;
  readonly totalMasjids: number;
  readonly totalMusholas: number;
}

interface DirectoryHeroViewProps {
  readonly summary: DirectorySummary | null;
}

export function DirectoryHeroView({ summary }: DirectoryHeroViewProps) {
  return (
    <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <DirectoryHeroCard
        label="Kecamatan Terpetakan"
        value={summary?.totalDistricts ?? 13}
      />
      <DirectoryHeroCard
        label="Kelurahan Terpetakan"
        value={summary?.totalVillages ?? 104}
      />
      <DirectoryHeroCard
        label="Masjid Terdaftar"
        value={summary?.totalMasjids ?? 0}
      />
      <DirectoryHeroCard
        label="Mushola Terdaftar"
        value={summary?.totalMusholas ?? 0}
      />
    </dl>
  );
}
