import type {
  GalleryItemRecord,
  PostRecord,
} from "@/modules/editorial/domain/interfaces/EditorialInterfaces";
import { PublicationRestorePanel } from "@/sections/editorial/molecules/PublicationRestorePanel";
import { PublikasiManager } from "@/sections/editorial/organisms/PublikasiManager";

interface EditorialSectionProps {
  readonly posts: readonly PostRecord[];
  readonly galleryItems: readonly GalleryItemRecord[];
  readonly canPublish: boolean;
}

export function EditorialSection({
  posts,
  galleryItems,
  canPublish,
}: EditorialSectionProps) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold tracking-tight text-slate-950">
          Publikasi, Galeri &amp; SEO Manager
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Kelola Berita, Khutbah Jumat, Galeri Dokumentasi, serta pratinjau
          Google Search Snippet secara real-time.
        </p>
      </div>
      <PublikasiManager
        posts={posts}
        galleryItems={galleryItems}
        canPublish={canPublish}
      />
      <PublicationRestorePanel />
    </div>
  );
}
