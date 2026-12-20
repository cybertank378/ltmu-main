import type { PaginationQuery } from "@/core/base/PaginationDTO";
import type {
  PublicationProps,
  PublicationStatus,
} from "@/modules/publications/domain/dto/PublicationDTO";
import type { PublicationEntity } from "@/modules/publications/domain/entities/PublicationEntity";

export interface PublicationListFilter {
  readonly category?: string;
  readonly status?: PublicationStatus;
  readonly search?: string;
  readonly includeDeleted?: boolean;
}

export interface PublicationRepository {
  create(
    data: Omit<PublicationProps, "createdAt" | "updatedAt" | "deletedAt">,
  ): Promise<PublicationEntity>;
  findById(
    id: string,
    includeDeleted?: boolean,
  ): Promise<PublicationEntity | null>;
  findBySlug(slug: string): Promise<PublicationEntity | null>;
  list(
    query: PaginationQuery,
    filter: PublicationListFilter,
  ): Promise<{ items: PublicationEntity[]; totalItems: number }>;
  softDelete(id: string, deletedAt: Date): Promise<PublicationEntity | null>;
  restore(id: string): Promise<PublicationEntity | null>;
}
