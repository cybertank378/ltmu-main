import type { Metadata } from "next";
import { draftMode } from "next/headers";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { JsonLd } from "@/components/seo/JsonLd";
import { getCmsContainer } from "@/core/di/container";
import {
  buildBreadcrumbJsonLd,
  buildPublicMetadata,
  SITE_NAME,
  SITE_URL,
  toAbsoluteHttpsUrl,
} from "@/core/seo/metadata";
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
      title: "Publikasi Tidak Ditemukan",
      robots: { index: false, follow: false },
    };
  }

  const explicitImage = post.ogImageUrl || post.coverImageUrl;
  const metadata = buildPublicMetadata({
    type: "article",
    title: post.metaTitle || post.title,
    description: post.metaDescription || post.excerpt,
    path: `/publikasi/${post.slug}`,
    canonicalUrl: post.canonicalUrl,
    image: explicitImage,
    imageAlt: post.coverImageAlt || post.title,
    publishedTime: (post.publishedAt ?? post.updatedAt).toISOString(),
    modifiedTime: post.updatedAt.toISOString(),
    authors: [SITE_NAME],
  });

  // Jika artikel tidak memiliki cover image, biarkan Next.js otomatis memakai
  // route hashed opengraph-image.tsx (menghindari 404 pada path statis).
  if (!explicitImage) {
    return {
      ...metadata,
      openGraph: metadata.openGraph
        ? { ...metadata.openGraph, images: undefined }
        : undefined,
      twitter: metadata.twitter
        ? { ...metadata.twitter, images: undefined }
        : undefined,
    };
  }

  return metadata;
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

  const articleUrl = post.canonicalUrl
    ? toAbsoluteHttpsUrl(post.canonicalUrl)
    : `${SITE_URL}/publikasi/${post.slug}`;
  const articleImage = toAbsoluteHttpsUrl(
    post.ogImageUrl || post.coverImageUrl,
  );

  const newsArticleSchema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: post.title,
    description: post.metaDescription || post.excerpt,
    image: [articleImage],
    datePublished: (post.publishedAt ?? post.updatedAt).toISOString(),
    dateModified: post.updatedAt.toISOString(),
    mainEntityOfPage: articleUrl,
    author: {
      "@type": "Organization",
      name: "LTMNU Kota Tangerang",
      url: "https://www.ltmnukotatangerang.com",
    },
    publisher: {
      "@type": "Organization",
      name: "LTMNU Kota Tangerang",
      logo: {
        "@type": "ImageObject",
        url: "https://www.ltmnukotatangerang.com/web-app-manifest-512x512.png",
      },
    },
  };

  const breadcrumbSchema = buildBreadcrumbJsonLd([
    { name: "Beranda", path: "/" },
    { name: "Publikasi", path: "/publikasi" },
    { name: post.title, path: `/publikasi/${post.slug}` },
  ]);

  return (
    <>
      <JsonLd data={newsArticleSchema} />
      <JsonLd data={breadcrumbSchema} />
      <EditorialDetailSection
        post={post}
        related={related}
        isDraftMode={isDraftMode}
        articleUrl={articleUrl}
      />
    </>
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
