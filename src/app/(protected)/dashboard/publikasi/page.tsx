import { getCmsContainer } from "@/core/di/container";
import { EditorialSection } from "@/sections/editorial/pages/EditorialSection";
import { requireAdminSession } from "@/security/adminSession";

export const instant = false;

export default async function DashboardPublikasiPage() {
  const actor = await requireAdminSession(["SUPER_ADMIN", "ADMIN_LTMNU"]);
  const { publicationRepository } = getCmsContainer();

  const [posts, galleryItems] = await Promise.all([
    publicationRepository.listPosts({ limit: 50 }),
    publicationRepository.listGalleryItems(false),
  ]);

  return (
    <EditorialSection
      posts={posts}
      galleryItems={galleryItems}
      canPublish={actor.role === "SUPER_ADMIN" || actor.role === "ADMIN_LTMNU"}
    />
  );
}
