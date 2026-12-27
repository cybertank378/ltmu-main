import { BaseEntity } from "@/core/base/BaseEntity";
import type {
  ContentLocale,
  ContentStatus,
} from "@/modules/cms/domain/types/ContentFilter";
import type { ContentCode } from "@/modules/cms/domain/value-objects/ContentCode";

export interface ContentSectionProps {
  readonly id: string;
  readonly sectionType: string;
  readonly sortOrder: number;
  readonly contentJson: Record<string, unknown>;
  readonly isVisible: boolean;
}

export interface ContentEntityProps {
  readonly code: ContentCode;
  readonly locale: ContentLocale;
  readonly title: string;
  readonly body: string | null;
  readonly seoTitle: string | null;
  readonly seoDescription: string | null;
  readonly ogImageUrl: string | null;
  readonly status: ContentStatus;
  readonly version: number;
  readonly authorUserId: string;
  readonly publishedAt: Date | null;
  readonly deletedAt: Date | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly sections: readonly ContentSectionProps[];
}

export class ContentEntity extends BaseEntity<ContentEntityProps> {
  // biome-ignore lint/complexity/noUselessConstructor: membuka akses constructor BaseEntity yang protected menjadi public
  public constructor(id: string, props: ContentEntityProps) {
    super(id, props);
  }

  public get code(): ContentCode {
    return this.props.code;
  }

  public get locale(): ContentLocale {
    return this.props.locale;
  }

  public get title(): string {
    return this.props.title;
  }

  public get body(): string | null {
    return this.props.body;
  }

  public get seoTitle(): string | null {
    return this.props.seoTitle;
  }

  public get seoDescription(): string | null {
    return this.props.seoDescription;
  }

  public get ogImageUrl(): string | null {
    return this.props.ogImageUrl;
  }

  public get status(): ContentStatus {
    return this.props.status;
  }

  public get version(): number {
    return this.props.version;
  }

  public get authorUserId(): string {
    return this.props.authorUserId;
  }

  public get publishedAt(): Date | null {
    return this.props.publishedAt;
  }

  public get deletedAt(): Date | null {
    return this.props.deletedAt;
  }

  public get createdAt(): Date {
    return this.props.createdAt;
  }

  public get updatedAt(): Date {
    return this.props.updatedAt;
  }

  public get sections(): readonly ContentSectionProps[] {
    return this.props.sections;
  }

  public isDeleted(): boolean {
    return this.props.deletedAt !== null;
  }
}
