import type { Metadata } from "next";
import { draftMode } from "next/headers";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { env } from "@/core/config/env";
import { getCmsContainer } from "@/core/di/container";
import {
  getCachedPostBySlug,
  getCachedPublishedPosts,
} from "@/libs/publicCachedQueries";
import { RichTextRenderer } from "@/sections/editorial/atoms/RichTextRenderer";
import { Breadcrumb } from "@/sections/landing/molecules/Breadcrumb";

interface PublikasiDetailPageProps {
  readonly params: Promise<{ readonly slug: string }>;
}

export async function generateMetadata({
  params,
}: PublikasiDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getCachedPostBySlug(slug);
  if (!post) {
    return {
      title: "Publikasi Tidak Ditemukan | LTMNU Kota Tangerang",
    };
  }

  const title = post.metaTitle || `${post.title} | LTMNU Kota Tangerang`;
  const description = post.metaDescription || post.excerpt;
  const canonical =
    post.canonicalUrl || `${env.APP_URL}/publikasi/${post.slug}`;
  const ogImage = post.ogImageUrl || post.coverImageUrl;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      type: "article",
      url: canonical,
      ...(ogImage ? { images: [{ url: ogImage }] } : {}),
    },
  };
}

async function PublikasiDetailContent({ params }: PublikasiDetailPageProps) {
  const { slug } = await params;
  const { isEnabled: isDraftMode } = await draftMode();
  const { publicationRepository } = getCmsContainer();

  const [post, allPosts] = await Promise.all([
    isDraftMode
      ? publicationRepository.findPostBySlug(slug)
      : getCachedPostBySlug(slug),
    getCachedPublishedPosts(),
  ]);

  if (!post) {
    notFound();
  }

  const related = allPosts
    .filter((item) => item.slug !== post.slug && item.type === post.type)
    .slice(0, 3);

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

export default function PublikasiDetailPage({
  params,
}: PublikasiDetailPageProps) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-4xl px-4 py-16 text-center text-sm text-slate-500">
          Memuat publikasi...
        </main>
      }
    >
      <PublikasiDetailContent params={params} />
    </Suspense>
  );
}
