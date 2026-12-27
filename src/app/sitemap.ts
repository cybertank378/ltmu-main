import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getCmsContainer } from "@/core/di/container";
import { SITE_URL } from "@/core/seo/metadata";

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
  await connection();
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = STATIC_PUBLIC_ROUTES.map(
    (route) => ({
      url: `${SITE_URL}${route}`,
      lastModified: now,
      changeFrequency: route === "" ? "daily" : "weekly",
      priority: route === "" ? 1.0 : 0.8,
    }),
  );

  try {
    const { publicationRepository } = getCmsContainer();
    const publishedPosts = await publicationRepository.listPublishedPostSlugs();

    const postEntries: MetadataRoute.Sitemap = publishedPosts.map((post) => ({
      url: `${SITE_URL}/publikasi/${post.slug}`,
      lastModified: post.updatedAt,
      changeFrequency: "weekly",
      priority: 0.7,
    }));

    return [...staticEntries, ...postEntries];
  } catch {
    return staticEntries;
  }
}
