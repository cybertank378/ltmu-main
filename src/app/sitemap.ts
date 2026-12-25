import type { MetadataRoute } from "next";
import { getCmsContainer } from "@/core/di/container";

const BASE_URL = "https://www.ltmnukotatangerang.com";

const STATIC_PUBLIC_ROUTES = [
  "",
  "/profil",
  "/direktori",
  "/program/kegiatan",
  "/program/crowdfunding",
  "/program/keuangan",
  "/publikasi",
  "/kontak",
] as const;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = STATIC_PUBLIC_ROUTES.map(
    (route) => ({
      url: `${BASE_URL}${route}`,
      lastModified: now,
      changeFrequency: route === "" ? "daily" : "weekly",
      priority: route === "" ? 1.0 : 0.8,
    }),
  );

  try {
    const { publicationRepository } = getCmsContainer();
    const publishedPosts = await publicationRepository.listPublishedPostSlugs();

    const postEntries: MetadataRoute.Sitemap = publishedPosts.map((post) => ({
      url: `${BASE_URL}/publikasi/${post.slug}`,
      lastModified: post.updatedAt,
      changeFrequency: "weekly",
      priority: 0.7,
    }));

    return [...staticEntries, ...postEntries];
  } catch {
    return staticEntries;
  }
}
