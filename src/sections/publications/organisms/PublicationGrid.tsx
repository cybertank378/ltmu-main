import type { PublicationResponseDTO } from "@/modules/publications/domain/dto/PublicationDTO";
import { PublicationCard } from "@/sections/publications/molecules/PublicationCard";

interface PublicationGridProps {
  readonly publications: readonly PublicationResponseDTO[];
}

export function PublicationGrid({ publications }: PublicationGridProps) {
  if (publications.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center">
        <p className="text-sm font-medium text-slate-700">
          Belum ada berita atau publikasi yang diterbitkan.
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Artikel resmi LTMNU Kota Tangerang akan tampil di sini setelah
          berstatus Terbit.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      {publications.map((publication) => (
        <PublicationCard key={publication.id} publication={publication} />
      ))}
    </div>
  );
}
