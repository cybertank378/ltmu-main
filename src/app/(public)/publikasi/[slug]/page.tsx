import type { Metadata } from "next";
import { draftMode } from "next/headers";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { env } from "@/core/config/env";
import { getCmsContainer } from "@/core/di/container";
import {
  getCachedPostBySlug,
  getCachedPublishedPosts,
} from "@/libs/publicCachedQueries";
import { EditorialDetailSection } from "@/sections/editorial/pages/EditorialDetailSection";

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
    <EditorialDetailSection
      post={post}
      related={related}
      isDraftMode={isDraftMode}
    />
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
