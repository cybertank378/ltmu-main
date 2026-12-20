import type { Metadata } from "next";
import {
  getCachedGalleryItems,
  getCachedPublishedPosts,
} from "@/libs/publicCachedQueries";
import { EditorialPublicSection } from "@/sections/editorial/pages/EditorialPublicSection";

export const metadata: Metadata = {
  title: "Publikasi, Khutbah Jumat & Galeri | LTMNU Kota Tangerang",
  description:
    "Berita dakwah, naskah Khutbah Jumat, dan galeri dokumentasi kegiatan PC LTMNU Kota Tangerang.",
};

export default async function PublikasiPage() {
  const [posts, galleryItems] = await Promise.all([
    getCachedPublishedPosts(),
    getCachedGalleryItems(),
  ]);

  return <EditorialPublicSection posts={posts} galleryItems={galleryItems} />;
}
