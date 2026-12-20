export type PublicationStatus = "DRAFT" | "REVIEW" | "PUBLISHED";

export interface PublicationProps {
  readonly title: string;
  readonly slug: string;
  readonly excerpt: string;
  readonly content: string;
  readonly category: string;
  readonly coverImage: string | null;
  readonly status: PublicationStatus;
  readonly authorUserId: string;
  readonly publishedAt: Date | null;
  readonly deletedAt: Date | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface CreatePublicationInput {
  readonly title: string;
  readonly slug?: string;
  readonly excerpt: string;
  readonly content: string;
  readonly category: string;
  readonly coverImage?: string | null;
  readonly status?: PublicationStatus;
  readonly authorUserId: string;
}

export interface ListPublicationsQuery {
  readonly page?: number;
  readonly limit?: number;
  readonly category?: string;
  readonly status?: PublicationStatus;
  readonly search?: string;
  readonly includeDeleted?: boolean;
}

export interface PublicationResponseDTO {
  readonly id: string;
  readonly title: string;
  readonly slug: string;
  readonly excerpt: string;
  readonly content: string;
  readonly category: string;
  readonly coverImage: string | null;
  readonly status: PublicationStatus;
  readonly authorUserId: string;
  readonly publishedAt: string | null;
  readonly deletedAt: string | null;
  readonly createdAt: string;
  readonly updatedAt: string;
}
