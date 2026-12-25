import type { RichTextDocument } from "@/modules/editorial/domain/value-objects/RichTextJson";

export type LegacyArticleStatus = "DRAFT" | "REVIEW" | "PUBLISHED";
export type UnifiedPostStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";
export type UnifiedPostType = "NEWS" | "KHUTBAH";

export interface LegacyArticleInput {
  readonly title: string;
  readonly slug: string;
  readonly excerpt: string;
  readonly category: string;
  readonly coverImage: string | null;
  readonly status: LegacyArticleStatus;
  readonly publishedAt: Date | null;
  readonly deletedAt: Date | null;
}

export interface UnifiedPostCreateData {
  readonly type: UnifiedPostType;
  readonly title: string;
  readonly slug: string;
  readonly excerpt: string;
  readonly contentJson: RichTextDocument;
  readonly coverImageUrl: string | null;
  readonly coverImageAlt: string | null;
  readonly status: UnifiedPostStatus;
  readonly publishedAt: Date | null;
  readonly authorId: string;
}

export function mapArticleStatusToPostStatus(
  status: LegacyArticleStatus,
  deletedAt: Date | null,
): UnifiedPostStatus {
  if (deletedAt !== null) {
    return "ARCHIVED";
  }
  return status === "PUBLISHED" ? "PUBLISHED" : "DRAFT";
}

export function inferPostTypeFromCategory(category: string): UnifiedPostType {
  return category.toLowerCase().includes("khutbah") ? "KHUTBAH" : "NEWS";
}

export function mapArticleToPostData(
  article: LegacyArticleInput,
  contentJson: RichTextDocument,
  authorId: string,
): UnifiedPostCreateData {
  const status = mapArticleStatusToPostStatus(
    article.status,
    article.deletedAt,
  );
  return {
    type: inferPostTypeFromCategory(article.category),
    title: article.title,
    slug: article.slug,
    excerpt: article.excerpt,
    contentJson,
    coverImageUrl: article.coverImage,
    coverImageAlt: article.coverImage ? article.title : null,
    status,
    publishedAt: status === "PUBLISHED" ? article.publishedAt : null,
    authorId,
  };
}
