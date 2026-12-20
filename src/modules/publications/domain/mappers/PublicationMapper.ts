import type { PublicationResponseDTO } from "@/modules/publications/domain/dto/PublicationDTO";
import type { PublicationEntity } from "@/modules/publications/domain/entities/PublicationEntity";

export function mapPublicationEntityToDTO(
  entity: PublicationEntity,
): PublicationResponseDTO {
  return {
    id: entity.id,
    title: entity.title,
    slug: entity.slug,
    excerpt: entity.excerpt,
    content: entity.content,
    category: entity.category,
    coverImage: entity.coverImage,
    status: entity.status,
    authorUserId: entity.authorUserId,
    publishedAt: entity.publishedAt ? entity.publishedAt.toISOString() : null,
    deletedAt: entity.deletedAt ? entity.deletedAt.toISOString() : null,
    createdAt: entity.createdAt.toISOString(),
    updatedAt: entity.updatedAt.toISOString(),
  };
}
