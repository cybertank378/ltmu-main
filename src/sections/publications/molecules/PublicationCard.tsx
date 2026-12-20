import { formatDateJakarta } from "@/libs/DateUtils";
import type { PublicationResponseDTO } from "@/modules/publications/domain/dto/PublicationDTO";
import { StatusBadge } from "@/sections/publications/atoms/StatusBadge";

interface PublicationCardProps {
  readonly publication: PublicationResponseDTO;
}

export function PublicationCard({ publication }: PublicationCardProps) {
  const displayDate = formatDateJakarta(
    publication.publishedAt ?? publication.createdAt,
  );

  return (
    <article className="flex h-full flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-emerald-700/40">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
            {publication.category}
          </span>
          <StatusBadge status={publication.status} />
        </div>
        <h3 className="text-lg font-semibold leading-snug text-slate-900">
          {publication.title}
        </h3>
        <p className="line-clamp-3 text-sm leading-relaxed text-slate-600">
          {publication.excerpt}
        </p>
      </div>
      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
        <span>{displayDate}</span>
        <span className="font-medium text-emerald-800">
          /{publication.slug}
        </span>
      </div>
    </article>
  );
}
