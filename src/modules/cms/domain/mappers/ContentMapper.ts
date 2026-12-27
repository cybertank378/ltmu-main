import type {
  ContentResponseDTO,
  PaginatedContentResponseDTO,
} from "@/modules/cms/domain/dto/ContentResponseDTO";
import {
  ContentEntity,
  type ContentSectionProps,
} from "@/modules/cms/domain/entities/ContentEntity";
import type { PaginatedContentEntities } from "@/modules/cms/domain/interfaces/ContentInterfaces";
import type {
  ContentLocale,
  ContentStatus,
} from "@/modules/cms/domain/types/ContentFilter";
import { ContentCode } from "@/modules/cms/domain/value-objects/ContentCode";

export interface ContentPersistenceRecord {
  readonly id: string;
  readonly slug: string;
  readonly locale: string;
  readonly title: string;
  readonly body?: string | null;
  readonly seoTitle: string | null;
  readonly seoDescription: string | null;
  readonly ogImageUrl: string | null;
  readonly status: string;
  readonly version: number;
  readonly authorUserId: string;
  readonly publishedAt: Date | null;
  readonly deletedAt: Date | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly sections?: ReadonlyArray<{
    readonly id: string;
    readonly sectionType: string;
    readonly sortOrder: number;
    readonly contentJson: unknown;
    readonly isVisible: boolean;
  }>;
}

function asJsonObject(value: unknown): Record<string, unknown> {
  if (typeof value === "object" && value !== null && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return {};
}

export function mapPersistenceToContentEntity(
  row: ContentPersistenceRecord,
): ContentEntity {
  const sections: readonly ContentSectionProps[] = (row.sections ?? []).map(
    (section) => ({
      id: section.id,
      sectionType: section.sectionType,
      sortOrder: section.sortOrder,
      contentJson: asJsonObject(section.contentJson),
      isVisible: section.isVisible,
    }),
  );

  return new ContentEntity(row.id, {
    code: ContentCode.create(row.slug),
    locale: (row.locale === "en" ? "en" : "id") as ContentLocale,
    title: row.title,
    body: row.body ?? null,
    seoTitle: row.seoTitle,
    seoDescription: row.seoDescription,
    ogImageUrl: row.ogImageUrl,
    status: row.status as ContentStatus,
    version: row.version,
    authorUserId: row.authorUserId,
    publishedAt: row.publishedAt,
    deletedAt: row.deletedAt,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    sections,
  });
}

export function mapContentEntityToResponseDTO(
  entity: ContentEntity,
): ContentResponseDTO {
  return {
    id: entity.id,
    code: entity.code.value,
    locale: entity.locale,
    title: entity.title,
    body: entity.body,
    seoTitle: entity.seoTitle,
    seoDescription: entity.seoDescription,
    ogImageUrl: entity.ogImageUrl,
    status: entity.status,
    version: entity.version,
    authorUserId: entity.authorUserId,
    publishedAt: entity.publishedAt ? entity.publishedAt.toISOString() : null,
    deletedAt: entity.deletedAt ? entity.deletedAt.toISOString() : null,
    createdAt: entity.createdAt.toISOString(),
    updatedAt: entity.updatedAt.toISOString(),
    sections: entity.sections.map((section) => ({
      id: section.id,
      sectionType: section.sectionType,
      sortOrder: section.sortOrder,
      contentJson: section.contentJson,
      isVisible: section.isVisible,
    })),
  };
}

export function mapPaginatedContentToResponseDTO(
  paginated: PaginatedContentEntities,
): PaginatedContentResponseDTO {
  return {
    items: paginated.items.map(mapContentEntityToResponseDTO),
    meta: paginated.meta,
  };
}
