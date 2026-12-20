import { formatDateJakarta } from "@/libs/DateUtils";
import type { PublicationResponseDTO } from "@/modules/publications/domain/dto/PublicationDTO";
import { PublicationDetailField } from "@/sections/publications/atoms/PublicationDetailField";
import { StatusBadge } from "@/sections/publications/atoms/StatusBadge";

interface PublicationDetailCardProps {
  readonly publication: PublicationResponseDTO;
}

export function PublicationDetailCard({
  publication,
}: PublicationDetailCardProps) {
  return (
    <article className="space-y-6 rounded-xl border border-slate-200 bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
        <h2 className="text-xl font-bold text-slate-900">
          {publication.title}
        </h2>
        <StatusBadge status={publication.status} />
      </div>

      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <PublicationDetailField label="Kategori" value={publication.category} />
        <PublicationDetailField label="Slug" value={`/${publication.slug}`} />
        <PublicationDetailField
          label="Tanggal Terbit"
          value={formatDateJakarta(
            publication.publishedAt ?? publication.createdAt,
          )}
        />
      </dl>

      <div className="space-y-2 border-t border-slate-100 pt-4 text-sm leading-relaxed text-slate-700">
        <p className="font-medium text-slate-900">{publication.excerpt}</p>
        <p className="whitespace-pre-line">{publication.content}</p>
      </div>
    </article>
  );
}
