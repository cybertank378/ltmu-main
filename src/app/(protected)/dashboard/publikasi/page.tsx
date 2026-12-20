import { getCmsContainer } from "@/core/di/container";
import { PublicationRestorePanel } from "@/sections/editorial/molecules/PublicationRestorePanel";
import { PublikasiManager } from "@/sections/editorial/organisms/PublikasiManager";
import { requireAdminSession } from "@/security/adminSession";

export default async function DashboardPublikasiPage() {
  const actor = await requireAdminSession(["SUPER_ADMIN", "ADMIN_LTMNU"]);
  const { publicationRepository } = getCmsContainer();

  const [posts, galleryItems] = await Promise.all([
    publicationRepository.listPosts({ limit: 50 }),
    publicationRepository.listGalleryItems(false),
  ]);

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
        canPublish={
          actor.role === "SUPER_ADMIN" || actor.role === "ADMIN_LTMNU"
        }
      />
      <PublicationRestorePanel />
    </div>
  );
}
