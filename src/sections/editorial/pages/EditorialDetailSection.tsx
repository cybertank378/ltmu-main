import Image from "next/image";
import type { PostRecord } from "@/modules/editorial/domain/interfaces/EditorialInterfaces";
import { RichTextRenderer } from "@/sections/editorial/atoms/RichTextRenderer";
import { Breadcrumb } from "@/sections/landing/molecules/Breadcrumb";

interface EditorialDetailSectionProps {
  readonly post: PostRecord;
  readonly related: readonly PostRecord[];
  readonly isDraftMode: boolean;
}

export function EditorialDetailSection({
  post,
  related,
  isDraftMode,
}: EditorialDetailSectionProps) {
  return (
    <main className="mx-auto max-w-4xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      {isDraftMode ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-950">
          <span>
            Mode Pratinjau Draft Aktif — Status artikel saat ini: {post.status}
          </span>
          <a
            href="/api/draft/disable?returnTo=/dashboard/publikasi"
            className="rounded-md bg-amber-900 px-3 py-1.5 text-white hover:bg-amber-800"
          >
            Keluar Mode Pratinjau
          </a>
        </div>
      ) : null}
      <Breadcrumb
        items={[
          { label: "Publikasi", href: "/publikasi" },
          { label: post.title },
        ]}
      />

      <article className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-10">
        <div className="space-y-3">
          <span className="rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800">
            {post.type === "KHUTBAH" ? "Khutbah Jumat" : "Berita & Artikel"}
          </span>
          <h1 className="font-serif text-2xl font-bold leading-tight text-slate-950 sm:text-4xl">
            {post.title}
          </h1>
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
            <span>Penulis: {post.authorName ?? "Redaksi LTMNU"}</span>
            {post.publishedAt ? (
              <span>
                Tayang:{" "}
                {new Intl.DateTimeFormat("id-ID", {
                  day: "2-digit",
                  month: "long",
                  year: "numeric",
                }).format(new Date(post.publishedAt))}
              </span>
            ) : null}
          </div>
        </div>

        {post.coverImageUrl ? (
          <div className="relative h-72 w-full overflow-hidden rounded-xl bg-slate-100 sm:h-96">
            <Image
              src={post.coverImageUrl}
              alt={post.coverImageAlt ?? post.title}
              fill
              unoptimized
              className="object-cover"
            />
          </div>
        ) : null}

        <RichTextRenderer content={post.contentJson} />
      </article>

      {related.length > 0 ? (
        <section className="space-y-4">
          <h2 className="font-serif text-xl font-bold text-slate-950">
            Publikasi Terkait
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {related.map((item) => (
              <a
                key={item.id}
                href={`/publikasi/${item.slug}`}
                className="rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-emerald-700/40"
              >
                <p className="text-xs font-semibold text-emerald-800">
                  {item.type === "KHUTBAH" ? "Khutbah" : "Berita"}
                </p>
                <h3 className="mt-1 text-sm font-bold text-slate-950">
                  {item.title}
                </h3>
              </a>
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}
