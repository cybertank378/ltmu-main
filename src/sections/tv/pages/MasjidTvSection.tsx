import {
  MasjidTvView,
  type TvBalancesState,
} from "@/sections/tv/organisms/MasjidTvView";

interface MasjidTvSectionProps {
  readonly masjidId?: string;
  readonly initialData: TvBalancesState;
}

export function MasjidTvSection({
  masjidId,
  initialData,
}: MasjidTvSectionProps) {
  return <MasjidTvView masjidId={masjidId} initialData={initialData} />;
}
