import type { Metadata } from "next";
import {
  getCachedGalleryItems,
  getCachedPublishedPosts,
} from "@/libs/publicCachedQueries";
import { PublikasiPublicView } from "@/sections/editorial/organisms/PublikasiPublicView";
import { Breadcrumb } from "@/sections/landing/molecules/Breadcrumb";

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

  return (
    <main className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
      <div className="space-y-4">
        <Breadcrumb items={[{ label: "Publikasi" }]} />
        <div className="max-w-3xl space-y-2">
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-800">
            Media &amp; Dokumentasi
          </p>
          <h1 className="font-serif text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Berita, Khutbah Jumat &amp; Galeri Kegiatan
          </h1>
          <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
            Ikuti kabar terbaru kemakmuran masjid, naskah khutbah moderat
            Aswaja, serta dokumentasi kegiatan di 13 kecamatan Kota Tangerang.
          </p>
        </div>
      </div>

      <PublikasiPublicView posts={posts} galleryItems={galleryItems} />
    </main>
  );
}
