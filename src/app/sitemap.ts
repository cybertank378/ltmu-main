import type { MetadataRoute } from "next";
import { env } from "@/core/config/env";
import { getCmsContainer } from "@/core/di/container";

const STATIC_PUBLIC_ROUTES = [
  "",
  "/profil",
  "/program/kegiatan",
  "/program/crowdfunding",
  "/program/keuangan",
  "/publikasi",
  "/kontak",
] as const;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = env.APP_URL.replace(/\/+$/, "");
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = STATIC_PUBLIC_ROUTES.map(
    (route) => ({
      url: `${baseUrl}${route}`,
      lastModified: now,
      changeFrequency: route === "" ? "daily" : "weekly",
      priority: route === "" ? 1.0 : 0.8,
    }),
  );

  try {
    const { publicationRepository } = getCmsContainer();
    const publishedPosts = await publicationRepository.listPublishedPostSlugs();

    const postEntries: MetadataRoute.Sitemap = publishedPosts.map((post) => ({
      url: `${baseUrl}/publikasi/${post.slug}`,
      lastModified: post.updatedAt,
      changeFrequency: "weekly",
      priority: 0.7,
    }));

    return [...staticEntries, ...postEntries];
  } catch {
    return staticEntries;
  }
}
