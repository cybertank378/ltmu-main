import type {
  CmsPageResponseDTO,
  UpsertCmsPageInput,
} from "@/modules/cms/domain/dto/CmsPageDTO";
import type { CmsLocaleCode } from "@/modules/cms/domain/value-objects/CmsLocale";

export interface CmsPageRepositoryPort {
  findBySlugAndLocale(
    slug: string,
    locale: CmsLocaleCode,
    includeDraft?: boolean,
  ): Promise<CmsPageResponseDTO | null>;
  upsertPageWithRevision(params: {
    readonly input: UpsertCmsPageInput;
    readonly authorUserId: string;
    readonly beforeSnapshot: CmsPageResponseDTO | null;
  }): Promise<CmsPageResponseDTO>;
}
