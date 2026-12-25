import type { Metadata } from "next";
import { draftMode } from "next/headers";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { JsonLd } from "@/components/seo/JsonLd";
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

  const title = post.metaTitle || post.title;
  const description = post.metaDescription || post.excerpt;
  const canonical =
    post.canonicalUrl ||
    `https://www.ltmnukotatangerang.com/publikasi/${post.slug}`;
  const ogImage =
    post.ogImageUrl ||
    post.coverImageUrl ||
    "/images/hero-masjid-illustration.jpg";

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      type: "article",
      url: canonical,
      images: [{ url: ogImage, width: 1200, height: 630, alt: post.title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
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

  const articleUrl = `https://www.ltmnukotatangerang.com/publikasi/${post.slug}`;
  const articleImage =
    post.ogImageUrl ||
    post.coverImageUrl ||
    "https://www.ltmnukotatangerang.com/images/hero-masjid-illustration.jpg";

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

  const breadcrumbSchema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Beranda",
        item: "https://www.ltmnukotatangerang.com",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Publikasi",
        item: "https://www.ltmnukotatangerang.com/publikasi",
      },
      {
        "@type": "ListItem",
        position: 3,
        name: post.title,
        item: articleUrl,
      },
    ],
  };

  return (
    <>
      <JsonLd data={newsArticleSchema} />
      <JsonLd data={breadcrumbSchema} />
      <EditorialDetailSection
        post={post}
        related={related}
        isDraftMode={isDraftMode}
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
