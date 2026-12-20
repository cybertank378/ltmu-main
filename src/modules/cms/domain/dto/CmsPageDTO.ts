import type { CmsLocaleCode } from "@/modules/cms/domain/value-objects/CmsLocale";
import type {
  CmsPublishStatusValue,
  CmsSectionTypeValue,
} from "@/modules/cms/domain/value-objects/CmsSectionType";

export interface CmsSectionDTO {
  readonly id: string;
  readonly sectionType: CmsSectionTypeValue;
  readonly sortOrder: number;
  readonly contentJson: Record<string, unknown>;
  readonly isVisible: boolean;
}

export interface CmsPageResponseDTO {
  readonly id: string;
  readonly slug: string;
  readonly locale: CmsLocaleCode;
  readonly title: string;
  readonly seoTitle: string | null;
  readonly seoDescription: string | null;
  readonly ogImageUrl: string | null;
  readonly status: CmsPublishStatusValue;
  readonly publishedAt: string | null;
  readonly version: number;
  readonly sections: readonly CmsSectionDTO[];
  readonly updatedAt: string;
}

export interface UpsertCmsSectionInput {
  readonly sectionType: CmsSectionTypeValue;
  readonly sortOrder: number;
  readonly contentJson: Record<string, unknown>;
  readonly isVisible?: boolean;
}

export interface UpsertCmsPageInput {
  readonly slug: string;
  readonly locale: CmsLocaleCode;
  readonly title: string;
  readonly seoTitle?: string | null;
  readonly seoDescription?: string | null;
  readonly ogImageUrl?: string | null;
  readonly status: CmsPublishStatusValue;
  readonly sections: readonly UpsertCmsSectionInput[];
  readonly diffSummary?: string;
}
