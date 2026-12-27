import {
  ArrowLeft,
  Calendar,
  Clock,
  Globe,
  Newspaper,
  User,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ShareButtons } from "@/components/publikasi/ShareButtons";
import { SITE_URL, toAbsoluteHttpsUrl } from "@/core/seo/metadata";
import type { PostRecord } from "@/modules/editorial/domain/interfaces/EditorialInterfaces";
import { RichTextRenderer } from "@/sections/editorial/atoms/RichTextRenderer";
import { Breadcrumb } from "@/sections/landing/molecules/Breadcrumb";

interface EditorialDetailSectionProps {
  readonly post: PostRecord;
  readonly related: readonly PostRecord[];
  readonly isDraftMode: boolean;
  readonly articleUrl?: string;
}

function resolveAuthorLabel(authorName?: string | null): string {
  if (!authorName) {
    return "Redaksi LTMNU Kota Tangerang";
  }
  const normalized = authorName.trim().toLowerCase();
  if (normalized.includes("sso") || normalized === "admin") {
    return "Redaksi LTMNU Kota Tangerang";
  }
  return authorName;
}

function estimateReadingMinutes(contentJson: unknown): number {
  const serialized =
    typeof contentJson === "string"
      ? contentJson
      : JSON.stringify(contentJson ?? "");
  const words = serialized
    .replace(/[{}"[\]:,]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2).length;
  return Math.max(1, Math.round(words / 220));
}

function formatDateId(value: Date | string): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}

export function EditorialDetailSection({
  post,
  related,
  isDraftMode,
  articleUrl,
}: EditorialDetailSectionProps) {
  const shareUrl = post.canonicalUrl
    ? toAbsoluteHttpsUrl(post.canonicalUrl)
    : (articleUrl ?? `${SITE_URL}/publikasi/${post.slug}`);
  const shareTitle = post.metaTitle || post.title;
  const shareDescription = post.metaDescription || post.excerpt || undefined;
  const authorLabel = resolveAuthorLabel(post.authorName);
  const readingMinutes = estimateReadingMinutes(post.contentJson);
  const publishedDate = post.publishedAt
    ? formatDateId(post.publishedAt)
    : formatDateId(post.updatedAt);
  const categoryLabel =
    post.type === "KHUTBAH" ? "Khutbah Jumat" : "Berita & Artikel";
  const shortBreadcrumbTitle =
    post.title.length > 56 ? `${post.title.slice(0, 56).trim()}…` : post.title;

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {isDraftMode ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-950">
          <span>
            Mode Pratinjau Draft Aktif — Status artikel saat ini: {post.status}
          </span>
          <a
            href="/api/draft/disable?returnTo=/dashboard/publikasi"
            className="rounded-md bg-amber-900 px-3 py-1.5 text-white transition hover:bg-amber-800"
          >
            Keluar Mode Pratinjau
          </a>
        </div>
      ) : null}

      <Breadcrumb
        items={[
          { label: "Publikasi", href: "/publikasi" },
          { label: shortBreadcrumbTitle },
        ]}
      />

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* Main Article Column */}
        <article className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs lg:col-span-8">
          <div className="h-1.5 w-full bg-gradient-to-r from-[#0a472c] via-[#0f5c3a] to-[#c9a227]" />

          <div className="space-y-6 p-6 sm:p-8 lg:p-10">
            {/* Article Header */}
            <header className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-bold tracking-wide text-[#0f5c3a] uppercase">
                  <Newspaper size={12} aria-hidden="true" />
                  {categoryLabel}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600">
                  <Clock size={12} aria-hidden="true" />
                  {readingMinutes} menit baca
                </span>
              </div>

              <h1 className="font-serif text-2xl font-bold leading-snug tracking-tight text-slate-950 sm:text-3xl lg:text-[2.15rem] lg:leading-[1.22]">
                {post.title}
              </h1>

              {post.excerpt ? (
                <p className="border-l-4 border-[#c9a227] pl-4 text-sm leading-relaxed font-medium text-slate-600 sm:text-base">
                  {post.excerpt}
                </p>
              ) : null}

              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5 border-y border-slate-100 py-3 text-xs text-slate-500">
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                  <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                    <User
                      size={14}
                      className="text-emerald-700"
                      aria-hidden="true"
                    />
                    {authorLabel}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar
                      size={14}
                      className="text-emerald-700"
                      aria-hidden="true"
                    />
                    {publishedDate}
                  </span>
                </div>

                <ShareButtons
                  title={shareTitle}
                  url={shareUrl}
                  description={shareDescription}
                  label=""
                />
              </div>
            </header>

            {/* Full 16:9 Uncropped Cover Banner */}
            {post.coverImageUrl ? (
              <figure className="space-y-2">
                <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-slate-200/80 bg-slate-950/5 shadow-xs">
                  <Image
                    src={post.coverImageUrl}
                    alt={post.coverImageAlt ?? post.title}
                    fill
                    priority
                    unoptimized
                    className="object-cover object-center"
                  />
                </div>
                {post.coverImageAlt ? (
                  <figcaption className="text-center text-[11px] leading-relaxed text-slate-500">
                    {post.coverImageAlt}
                  </figcaption>
                ) : null}
              </figure>
            ) : null}

            {/* Article Body */}
            <div className="pt-1">
              <RichTextRenderer
                content={post.contentJson}
                className="space-y-4 text-[15px] leading-[1.82] text-slate-700 sm:text-base"
              />
            </div>

            {/* Bottom Share Bar */}
            <div className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-4">
              <ShareButtons
                title={shareTitle}
                url={shareUrl}
                description={shareDescription}
                label="Bagikan artikel ini:"
              />
            </div>

            {/* Footer Navigation */}
            <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-6">
              <Link
                href="/publikasi"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-[#0f5c3a]"
              >
                <ArrowLeft size={14} aria-hidden="true" />
                Kembali ke Semua Publikasi
              </Link>
              <span className="text-xs text-slate-400">
                © LTMNU Kota Tangerang
              </span>
            </footer>
          </div>
        </article>

        {/* Right Sticky Editorial Sidebar */}
        <aside className="space-y-5 lg:sticky lg:top-24 lg:col-span-4">
          {/* Article Meta Card */}
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
            <h2 className="text-xs font-bold tracking-wider text-slate-800 uppercase">
              Informasi Publikasi
            </h2>
            <dl className="mt-3 space-y-2.5 divide-y divide-slate-100 text-xs">
              <div className="flex items-center justify-between gap-3 pt-1">
                <dt className="text-slate-500">Kategori</dt>
                <dd className="font-semibold text-[#0f5c3a]">
                  {categoryLabel}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 pt-2.5">
                <dt className="text-slate-500">Penerbit</dt>
                <dd className="text-right font-semibold text-slate-800">
                  {authorLabel}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 pt-2.5">
                <dt className="text-slate-500">Tanggal Tayang</dt>
                <dd className="font-semibold text-slate-800">
                  {publishedDate}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 pt-2.5">
                <dt className="text-slate-500">Waktu Baca</dt>
                <dd className="font-semibold text-slate-800">
                  ± {readingMinutes} menit
                </dd>
              </div>
            </dl>
          </div>

          {/* Related Posts */}
          {related.length > 0 ? (
            <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
              <h2 className="text-xs font-bold tracking-wider text-slate-800 uppercase">
                Publikasi Terkait
              </h2>
              <div className="mt-4 space-y-4">
                {related.map((item) => (
                  <Link
                    key={item.id}
                    href={`/publikasi/${item.slug}`}
                    className="group flex gap-3 rounded-xl p-1.5 -mx-1.5 transition hover:bg-emerald-50/60"
                  >
                    {item.coverImageUrl ? (
                      <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                        <Image
                          src={item.coverImageUrl}
                          alt={item.coverImageAlt ?? item.title}
                          fill
                          unoptimized
                          className="object-cover transition duration-200 group-hover:scale-105"
                        />
                      </div>
                    ) : null}
                    <div className="min-w-0 space-y-1">
                      <p className="text-[10px] font-bold tracking-wide text-[#0f5c3a] uppercase">
                        {item.type === "KHUTBAH" ? "Khutbah" : "Berita"}
                      </p>
                      <h3 className="line-clamp-2 text-xs font-bold leading-snug text-slate-900 transition group-hover:text-[#0f5c3a]">
                        {item.title}
                      </h3>
                      {item.publishedAt ? (
                        <p className="text-[10px] text-slate-400">
                          {formatDateId(item.publishedAt)}
                        </p>
                      ) : null}
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ) : null}

          {/* NU CTA Card */}
          <div className="rounded-2xl border border-[#c9a227]/40 bg-gradient-to-br from-[#0a472c] via-[#0f5c3a] to-[#157a4e] p-5 text-white shadow-sm">
            <p className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-widest text-[#f3d87a] uppercase">
              <Globe size={12} aria-hidden="true" />
              Ekosistem Masjid NU
            </p>
            <h2 className="mt-2 font-serif text-base font-bold leading-snug">
              Jelajahi Direktori Masjid &amp; TakmirDigital
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-emerald-100/90">
              Temukan data masjid dan mushollah Ahlussunnah wal Jamaah yang
              terintegrasi di 13 kecamatan Kota Tangerang.
            </p>
            <Link
              href="/direktori"
              className="mt-4 inline-flex w-full items-center justify-center rounded-lg border border-[#f3d87a]/60 bg-white/10 px-4 py-2 text-xs font-bold text-[#f8e7a8] transition hover:bg-white/20"
            >
              Buka Direktori Masjid
            </Link>
          </div>
        </aside>
      </div>
    </main>
  );
}
