import type { Metadata } from "next";

export const SITE_NAME = "LTMNU Kota Tangerang";
export const SITE_URL = (
  process.env.NEXT_PUBLIC_APP_URL?.trim() ||
  "https://www.ltmnukotatangerang.com"
).replace(/\/+$/, "");
export const DEFAULT_OG_IMAGE = `${SITE_URL}/images/hero-masjid-illustration.jpg`;

export function toAbsoluteHttpsUrl(url?: string | null): string {
  if (!url || url.trim().length === 0) {
    return DEFAULT_OG_IMAGE;
  }
  const trimmed = url.trim();
  if (trimmed.startsWith("https://")) {
    return trimmed;
  }
  if (trimmed.startsWith("http://")) {
    return trimmed.replace(/^http:\/\//i, "https://");
  }
  if (trimmed.startsWith("//")) {
    return `https:${trimmed}`;
  }
  return `${SITE_URL}${trimmed.startsWith("/") ? "" : "/"}${trimmed}`;
}

export interface PublicMetadataOptions {
  readonly title: string;
  readonly description: string;
  readonly path: string;
  readonly image?: string | null;
  readonly imageAlt?: string | null;
  readonly type?: "website" | "article";
  readonly publishedTime?: string;
  readonly modifiedTime?: string;
  readonly authors?: readonly string[];
  readonly canonicalUrl?: string | null;
  readonly noIndex?: boolean;
}

export function buildPublicMetadata(options: PublicMetadataOptions): Metadata {
  const normalizedPath = options.path.startsWith("/")
    ? options.path
    : `/${options.path}`;
  const canonical = options.canonicalUrl
    ? toAbsoluteHttpsUrl(options.canonicalUrl)
    : `${SITE_URL}${normalizedPath === "/" ? "" : normalizedPath}`;
  const ogImage = toAbsoluteHttpsUrl(options.image);
  const ogImageAlt = options.imageAlt?.trim() || options.title;
  const fullTitle = options.title.includes(SITE_NAME)
    ? options.title
    : `${options.title} | ${SITE_NAME}`;

  return {
    title: options.title,
    description: options.description,
    alternates: { canonical },
    ...(options.noIndex ? { robots: { index: false, follow: false } } : {}),
    openGraph: {
      type: options.type ?? "website",
      locale: "id_ID",
      siteName: SITE_NAME,
      url: canonical,
      title: fullTitle,
      description: options.description,
      ...(options.type === "article"
        ? {
            ...(options.publishedTime
              ? { publishedTime: options.publishedTime }
              : {}),
            ...(options.modifiedTime
              ? { modifiedTime: options.modifiedTime }
              : {}),
            ...(options.authors ? { authors: [...options.authors] } : {}),
          }
        : {}),
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: ogImageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: options.description,
      images: [ogImage],
    },
  };
}

export interface BreadcrumbEntry {
  readonly name: string;
  readonly path?: string;
}

export function buildBreadcrumbJsonLd(
  items: readonly BreadcrumbEntry[],
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      ...(item.path
        ? {
            item: `${SITE_URL}${
              item.path === "/"
                ? ""
                : item.path.startsWith("/")
                  ? item.path
                  : `/${item.path}`
            }`,
          }
        : {}),
    })),
  };
}
