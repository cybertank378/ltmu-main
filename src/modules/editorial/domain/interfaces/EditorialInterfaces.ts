export type PublicationPostType = "NEWS" | "KHUTBAH";
export type PublicationPostStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

export interface PostRecord {
  readonly id: string;
  readonly type: PublicationPostType;
  readonly title: string;
  readonly slug: string;
  readonly excerpt: string;
  readonly contentJson: unknown;
  readonly coverImageUrl: string | null;
  readonly coverImageAlt: string | null;
  readonly status: PublicationPostStatus;
  readonly publishedAt: Date | null;
  readonly authorId: string;
  readonly authorName?: string;
  readonly metaTitle: string | null;
  readonly metaDescription: string | null;
  readonly ogImageUrl: string | null;
  readonly canonicalUrl: string | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface UpsertPostData {
  readonly id?: string;
  readonly type: PublicationPostType;
  readonly title: string;
  readonly slug: string;
  readonly excerpt: string;
  readonly contentJson: unknown;
  readonly coverImageUrl?: string | null;
  readonly coverImageAlt?: string | null;
  readonly status: PublicationPostStatus;
  readonly publishedAt?: Date | null;
  readonly authorId: string;
  readonly metaTitle?: string | null;
  readonly metaDescription?: string | null;
  readonly ogImageUrl?: string | null;
  readonly canonicalUrl?: string | null;
}

export interface GalleryItemRecord {
  readonly id: string;
  readonly title: string;
  readonly category: string;
  readonly caption: string | null;
  readonly imageUrl: string;
  readonly imageAlt: string;
  readonly eventDate: Date | null;
  readonly sortOrder: number;
  readonly isPublished: boolean;
  readonly uploadedById: string;
  readonly updatedAt: Date;
}

export interface UpsertGalleryItemData {
  readonly id?: string;
  readonly title: string;
  readonly category: string;
  readonly caption?: string | null;
  readonly imageUrl: string;
  readonly imageAlt: string;
  readonly eventDate?: Date | null;
  readonly sortOrder: number;
  readonly isPublished: boolean;
  readonly uploadedById: string;
}

export interface PublishedPostSlugEntry {
  readonly slug: string;
  readonly updatedAt: Date;
}

export interface PublicationRepository {
  listPosts(filter?: {
    readonly type?: PublicationPostType;
    readonly status?: PublicationPostStatus;
    readonly limit?: number;
  }): Promise<readonly PostRecord[]>;
  findPostById(id: string): Promise<PostRecord | null>;
  findPostBySlug(slug: string): Promise<PostRecord | null>;
  listPublishedPostSlugs(): Promise<readonly PublishedPostSlugEntry[]>;
  upsertPost(data: UpsertPostData): Promise<PostRecord>;
  deletePostById(id: string): Promise<void>;
  listGalleryItems(
    onlyPublished?: boolean,
  ): Promise<readonly GalleryItemRecord[]>;
  findGalleryItemById(id: string): Promise<GalleryItemRecord | null>;
  upsertGalleryItem(data: UpsertGalleryItemData): Promise<GalleryItemRecord>;
  deleteGalleryItemById(id: string): Promise<void>;
}
