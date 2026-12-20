import type {
  CreateContentRequestDTO,
  UpdateContentRequestDTO,
} from "@/modules/content/domain/dto/ContentRequestDTO";
import type { ContentEntity } from "@/modules/content/domain/entities/ContentEntity";
import type { ContentFilter } from "@/modules/content/domain/types/ContentFilter";
import type { ContentInclude } from "@/modules/content/domain/types/ContentInclude";
import type { ContentMetadata } from "@/modules/content/domain/types/ContentMetadata";

export interface ContentActorContext {
  readonly userId: string;
  readonly role: string;
}

export interface PaginatedContentEntities {
  readonly items: readonly ContentEntity[];
  readonly meta: ContentMetadata;
}

export interface IContentRepository {
  paginate(
    filter: ContentFilter,
    include?: ContentInclude,
  ): Promise<PaginatedContentEntities>;
  findById(id: string, include?: ContentInclude): Promise<ContentEntity | null>;
  findByCodeAndLocale(
    code: string,
    locale: "id" | "en",
  ): Promise<ContentEntity | null>;
  create(
    dto: CreateContentRequestDTO,
    authorUserId: string,
  ): Promise<ContentEntity>;
  update(id: string, dto: UpdateContentRequestDTO): Promise<ContentEntity>;
  softDelete(id: string): Promise<ContentEntity>;
  restore(id: string): Promise<ContentEntity>;
}
