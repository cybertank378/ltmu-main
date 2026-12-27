import type { Metadata } from "next";
import { buildPublicMetadata } from "@/core/seo/metadata";
import {
  getCachedGalleryItems,
  getCachedPublishedPosts,
} from "@/libs/publicCachedQueries";
import { EditorialPublicSection } from "@/sections/editorial/pages/EditorialPublicSection";

export const metadata: Metadata = buildPublicMetadata({
  title: "Publikasi, Khutbah Jumat & Galeri",
  description:
    "Berita dakwah, naskah Khutbah Jumat, dan galeri dokumentasi kegiatan LTMNU Kota Tangerang.",
  path: "/publikasi",
});

export default async function PublikasiPage() {
  const [posts, galleryItems] = await Promise.all([
    getCachedPublishedPosts(),
    getCachedGalleryItems(),
  ]);

  return <EditorialPublicSection posts={posts} galleryItems={galleryItems} />;
}
