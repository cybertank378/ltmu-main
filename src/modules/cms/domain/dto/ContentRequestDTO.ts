import type {
  ContentLocale,
  ContentStatus,
} from "@/modules/cms/domain/types/ContentFilter";

export interface ContentSectionInputDTO {
  readonly sectionType:
    | "HERO"
    | "ABOUT"
    | "SERVICES"
    | "PORTFOLIO"
    | "TESTIMONIALS"
    | "FAQ"
    | "LATEST_NEWS"
    | "CONTACT_LEAD";
  readonly sortOrder: number;
  readonly contentJson: Record<string, unknown>;
  readonly isVisible: boolean;
}

export interface CreateContentRequestDTO {
  readonly code: string;
  readonly locale: ContentLocale;
  readonly title: string;
  readonly body?: string | null;
  readonly seoTitle?: string | null;
  readonly seoDescription?: string | null;
  readonly ogImageUrl?: string | null;
  readonly status: ContentStatus;
  readonly sections?: readonly ContentSectionInputDTO[];
}

export interface UpdateContentRequestDTO {
  readonly code?: string;
  readonly locale?: ContentLocale;
  readonly title?: string;
  readonly body?: string | null;
  readonly seoTitle?: string | null;
  readonly seoDescription?: string | null;
  readonly ogImageUrl?: string | null;
  readonly status?: ContentStatus;
  readonly sections?: readonly ContentSectionInputDTO[];
}
