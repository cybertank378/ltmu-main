import { BaseEntity } from "@/core/base/BaseEntity";
import type { CmsLocaleCode } from "@/modules/cms/domain/value-objects/CmsLocale";
import type {
  CmsPublishStatusValue,
  CmsSectionTypeValue,
} from "@/modules/cms/domain/value-objects/CmsSectionType";

export interface CmsSectionBlock {
  readonly id: string;
  readonly sectionType: CmsSectionTypeValue;
  readonly sortOrder: number;
  readonly contentJson: Record<string, unknown>;
  readonly isVisible: boolean;
}

export interface CmsPageProps {
  readonly slug: string;
  readonly locale: CmsLocaleCode;
  readonly title: string;
  readonly seoTitle: string | null;
  readonly seoDescription: string | null;
  readonly ogImageUrl: string | null;
  readonly status: CmsPublishStatusValue;
  readonly publishedAt: Date | null;
  readonly version: number;
  readonly authorUserId: string;
  readonly sections: readonly CmsSectionBlock[];
  readonly deletedAt: Date | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

const VALID_PAGE_SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export class CmsPageEntity extends BaseEntity<CmsPageProps> {
  private constructor(id: string, props: CmsPageProps) {
    super(id, props);
  }

  public static create(id: string, props: CmsPageProps): CmsPageEntity {
    const normalizedSlug = props.slug.trim().toLowerCase();
    if (!VALID_PAGE_SLUG_REGEX.test(normalizedSlug)) {
      throw new Error(
        `Slug halaman CMS tidak valid: "${props.slug}". Gunakan huruf kecil, angka, dan tanda hubung.`,
      );
    }
    if (props.title.trim().length < 2) {
      throw new Error("Judul halaman CMS minimal 2 karakter.");
    }

    const sortedSections = [...props.sections].sort(
      (a, b) => a.sortOrder - b.sortOrder,
    );

    return new CmsPageEntity(id, {
      ...props,
      slug: normalizedSlug,
      title: props.title.trim(),
      sections: sortedSections,
    });
  }

  public get slug(): string {
    return this.props.slug;
  }

  public get locale(): CmsLocaleCode {
    return this.props.locale;
  }

  public get title(): string {
    return this.props.title;
  }

  public get status(): CmsPublishStatusValue {
    return this.props.status;
  }

  public get version(): number {
    return this.props.version;
  }

  public get visibleSections(): readonly CmsSectionBlock[] {
    return this.props.sections.filter((section) => section.isVisible);
  }
}
