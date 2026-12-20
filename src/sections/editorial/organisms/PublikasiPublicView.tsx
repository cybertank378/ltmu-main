"use client";

import { ArrowRight, BookOpen, Images, Newspaper } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import type {
  GalleryItemRecord,
  PostRecord,
} from "@/modules/editorial/domain/interfaces/EditorialInterfaces";
import { GalleryLightboxModal } from "@/sections/editorial/molecules/GalleryLightboxModal";
import { Button } from "@/shared-ui/components/Button";

interface PublikasiPublicViewProps {
  readonly posts: readonly PostRecord[];
  readonly galleryItems: readonly GalleryItemRecord[];
}

type PublikasiTab = "NEWS" | "KHUTBAH" | "GALLERY";

export function PublikasiPublicView({
  posts,
  galleryItems,
}: PublikasiPublicViewProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<PublikasiTab>("NEWS");
  const [galleryCategory, setGalleryCategory] = useState("ALL");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const filteredPosts = useMemo(() => {
    if (activeTab === "GALLERY") {
      return [];
    }
    return posts.filter((post) => post.type === activeTab);
  }, [posts, activeTab]);

  const galleryCategories = useMemo(() => {
    return ["ALL", ...Array.from(new Set(galleryItems.map((g) => g.category)))];
  }, [galleryItems]);

  const filteredGallery = useMemo(() => {
    if (galleryCategory === "ALL") {
      return galleryItems;
    }
    return galleryItems.filter((g) => g.category === galleryCategory);
  }, [galleryItems, galleryCategory]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant={activeTab === "NEWS" ? "primary" : "outline"}
          leftIcon={Newspaper}
          onClick={() => setActiveTab("NEWS")}
        >
          Berita &amp; Artikel
        </Button>
        <Button
          type="button"
          variant={activeTab === "KHUTBAH" ? "primary" : "outline"}
          leftIcon={BookOpen}
          onClick={() => setActiveTab("KHUTBAH")}
        >
          Khutbah Jumat
        </Button>
        <Button
          type="button"
          variant={activeTab === "GALLERY" ? "primary" : "outline"}
          leftIcon={Images}
          onClick={() => setActiveTab("GALLERY")}
        >
          Galeri Dokumentasi ({galleryItems.length})
        </Button>
      </div>

      {activeTab === "GALLERY" ? (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2">
            {galleryCategories.map((cat) => (
              <Button
                key={cat}
                type="button"
                size="sm"
                variant={galleryCategory === cat ? "primary" : "outline"}
                onClick={() => setGalleryCategory(cat)}
              >
                {cat === "ALL" ? "Semua Kategori" : cat}
              </Button>
            ))}
          </div>

          {filteredGallery.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">
              Belum ada foto dokumentasi pada kategori ini.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredGallery.map((item, idx) => (
                <article
                  key={item.id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
                >
                  <div className="relative h-52 w-full bg-slate-100">
                    <Image
                      src={item.imageUrl}
                      alt={item.imageAlt}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  </div>
                  <div className="space-y-2 p-4">
                    <span className="rounded bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                      {item.category}
                    </span>
                    <h3 className="text-sm font-bold text-slate-950">
                      {item.title}
                    </h3>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      fullWidth
                      onClick={() => setLightboxIndex(idx)}
                    >
                      Lihat Foto (Lightbox)
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          )}

          {lightboxIndex !== null ? (
            <GalleryLightboxModal
              items={filteredGallery}
              activeIndex={lightboxIndex}
              onChangeIndex={setLightboxIndex}
              onClose={() => setLightboxIndex(null)}
            />
          ) : null}
        </div>
      ) : filteredPosts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">
          Belum ada publikasi tayang pada kategori{" "}
          {activeTab === "NEWS" ? "Berita & Artikel" : "Khutbah Jumat"}.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredPosts.map((post) => (
            <article
              key={post.id}
              className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white"
            >
              <div>
                {post.coverImageUrl ? (
                  <div className="relative h-48 w-full bg-slate-100">
                    <Image
                      src={post.coverImageUrl}
                      alt={post.coverImageAlt ?? post.title}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  </div>
                ) : null}
                <div className="space-y-2 p-5">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="rounded bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-800">
                      {post.type === "KHUTBAH" ? "Khutbah Jumat" : "Berita"}
                    </span>
                    <span>
                      {post.publishedAt
                        ? new Intl.DateTimeFormat("id-ID", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          }).format(new Date(post.publishedAt))
                        : ""}
                    </span>
                  </div>
                  <h3 className="font-serif text-lg font-bold text-slate-950">
                    {post.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-600">
                    {post.excerpt}
                  </p>
                </div>
              </div>
              <div className="border-t border-slate-100 px-5 py-3">
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  rightIcon={ArrowRight}
                  onClick={() => router.push(`/publikasi/${post.slug}`)}
                  className="px-0 text-xs font-semibold text-emerald-800 hover:bg-transparent"
                >
                  Baca Selengkapnya
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
