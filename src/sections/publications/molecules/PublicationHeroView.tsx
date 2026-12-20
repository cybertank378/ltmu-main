import { PublicationHeroCard } from "@/sections/publications/atoms/PublicationHeroCard";

interface PublicationHeroViewProps {
  readonly totalCount: number;
}

export function PublicationHeroView({ totalCount }: PublicationHeroViewProps) {
  return (
    <PublicationHeroCard
      eyebrow="CMS Publikasi LTMNU"
      title="Berita, Artikel & Kegiatan Masjid"
      subtitle={`Total ${totalCount} publikasi terkelola dalam workflow Draft → Review → Published.`}
    />
  );
}
