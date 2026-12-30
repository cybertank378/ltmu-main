import { ArrowRight, Calendar } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { PostRecord } from "@/modules/editorial/domain/interfaces/EditorialInterfaces";

interface PublicationHomeSectionProps {
  readonly items: readonly PostRecord[];
}

function formatDateId(value: Date | string): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}

export function PublicationHomeSection({ items }: PublicationHomeSectionProps) {
  const visibleItems = items.slice(0, 3);
  if (visibleItems.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="home-publications-heading" className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-800">
            MEDIA &amp; DOKUMENTASI
          </p>
          <h2
            id="home-publications-heading"
            className="mt-1 font-serif text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl"
          >
            Publikasi Terbaru
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Kabar terbaru kemakmuran masjid, naskah khutbah moderat Aswaja,
            serta dokumentasi kegiatan LTMNU Kota Tangerang.
          </p>
        </div>

        <Link
          href="/publikasi"
          className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-emerald-800 transition-colors hover:text-emerald-950"
        >
          <span>Lihat Semua Publikasi</span>
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>

      <div className="flex flex-wrap justify-center gap-6">
        {visibleItems.map((post) => {
          const isKhutbah = post.type === "KHUTBAH";
          const categoryLabel = isKhutbah ? "Khutbah Jumat" : "Berita";
          const dateLabel = formatDateId(post.publishedAt ?? post.updatedAt);

          return (
            <article
              key={post.id}
              className="flex w-full max-w-sm flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md md:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)]"
            >
              {post.coverImageUrl ? (
                <Link
                  href={`/publikasi/${post.slug}`}
                  className="relative block aspect-video w-full overflow-hidden border-b border-slate-100 bg-slate-100"
                >
                  <Image
                    src={post.coverImageUrl}
                    alt={post.coverImageAlt ?? post.title}
                    fill
                    unoptimized
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-300 hover:scale-105"
                  />
                </Link>
              ) : null}

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span
                    className={
                      isKhutbah
                        ? "rounded-md bg-amber-50 px-2.5 py-0.5 font-semibold text-amber-800"
                        : "rounded-md bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-800"
                    }
                  >
                    {categoryLabel}
                  </span>
                  <span className="inline-flex items-center gap-1 text-slate-500">
                    <Calendar size={12} aria-hidden="true" />
                    {dateLabel}
                  </span>
                </div>

                <h3 className="mt-3 line-clamp-2 font-serif text-lg font-bold leading-snug text-slate-950">
                  <Link
                    href={`/publikasi/${post.slug}`}
                    className="transition-colors hover:text-emerald-800"
                  >
                    {post.title}
                  </Link>
                </h3>

                {post.excerpt ? (
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">
                    {post.excerpt}
                  </p>
                ) : null}

                <div className="mt-auto border-t border-slate-100 pt-4">
                  <Link
                    href={`/publikasi/${post.slug}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 transition-colors hover:text-emerald-950"
                  >
                    <span>Baca Selengkapnya</span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
