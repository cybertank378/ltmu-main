"use client";

interface SeoSnippetPreviewProps {
  readonly title: string;
  readonly slug: string;
  readonly description: string;
}

export function SeoSnippetPreview({
  title,
  slug,
  description,
}: SeoSnippetPreviewProps) {
  const resolvedTitle =
    title.trim() || "Judul Publikasi | LTMNU Kota Tangerang";
  const resolvedSlug = slug.trim() || "slug-artikel-anda";
  const resolvedDesc =
    description.trim() ||
    "Ringkasan meta description akan tampil di hasil pencarian Google...";

  const titleLen = resolvedTitle.length;
  const descLen = resolvedDesc.length;

  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <span className="font-bold uppercase tracking-wider text-slate-600">
          Pratinjau Google Search Snippet (Real-Time)
        </span>
        <div className="flex items-center gap-3 font-mono">
          <span
            className={titleLen <= 60 ? "text-emerald-700" : "text-amber-700"}
          >
            Title: {titleLen}/60
          </span>
          <span
            className={
              descLen >= 80 && descLen <= 160
                ? "text-emerald-700"
                : "text-amber-700"
            }
          >
            Desc: {descLen}/160
          </span>
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <p className="truncate text-xs text-slate-600">
          https://ltmnukotatangerang.com/publikasi/{resolvedSlug}
        </p>
        <p className="mt-1 line-clamp-1 text-base font-medium text-[#1a0dab]">
          {resolvedTitle}
        </p>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#4d5156]">
          {resolvedDesc}
        </p>
      </div>
    </div>
  );
}
