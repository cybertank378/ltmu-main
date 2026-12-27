import type {
  ContentLocale,
  ContentStatus,
} from "@/modules/cms/domain/types/ContentFilter";
import type { ContentMetadata } from "@/modules/cms/domain/types/ContentMetadata";

export interface ContentSectionResponseDTO {
  readonly id: string;
  readonly sectionType: string;
  readonly sortOrder: number;
  readonly contentJson: Record<string, unknown>;
  readonly isVisible: boolean;
}

export interface ContentResponseDTO {
  readonly id: string;
  readonly code: string;
  readonly locale: ContentLocale;
  readonly title: string;
  readonly body: string | null;
  readonly seoTitle: string | null;
  readonly seoDescription: string | null;
  readonly ogImageUrl: string | null;
  readonly status: ContentStatus;
  readonly version: number;
  readonly authorUserId: string;
  readonly publishedAt: string | null;
  readonly deletedAt: string | null;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly sections: readonly ContentSectionResponseDTO[];
}

export interface PaginatedContentResponseDTO {
  readonly items: readonly ContentResponseDTO[];
  readonly meta: ContentMetadata;
}
