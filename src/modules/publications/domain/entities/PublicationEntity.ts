import { BaseEntity } from "@/core/base/BaseEntity";
import type {
  PublicationProps,
  PublicationStatus,
} from "@/modules/publications/domain/dto/PublicationDTO";

export function slugifyTitle(title: string): string {
  return title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 120);
}

export function sanitizeHtmlContent(raw: string): string {
  return raw
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/\son\w+="[^"]*"/gi, "")
    .replace(/\son\w+='[^']*'/gi, "")
    .replace(/javascript:/gi, "");
}

export class PublicationEntity extends BaseEntity<PublicationProps> {
  private constructor(id: string, props: PublicationProps) {
    super(id, props);
  }

  public static create(id: string, props: PublicationProps): PublicationEntity {
    if (props.title.trim().length < 5) {
      throw new Error("Judul publikasi minimal 5 karakter.");
    }
    if (props.slug.trim().length < 3) {
      throw new Error("Slug publikasi tidak valid.");
    }
    return new PublicationEntity(id, props);
  }

  public get title(): string {
    return this.props.title;
  }

  public get slug(): string {
    return this.props.slug;
  }

  public get excerpt(): string {
    return this.props.excerpt;
  }

  public get content(): string {
    return this.props.content;
  }

  public get category(): string {
    return this.props.category;
  }

  public get coverImage(): string | null {
    return this.props.coverImage;
  }

  public get status(): PublicationStatus {
    return this.props.status;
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

  public isDeleted(): boolean {
    return this.props.deletedAt !== null;
  }
}
