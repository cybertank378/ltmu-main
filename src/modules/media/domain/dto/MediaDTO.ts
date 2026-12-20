export type MediaStorageProvider = "S3" | "LOCAL";

export interface MediaResponseDTO {
  readonly id: string;
  readonly fileName: string;
  readonly storageKey: string;
  readonly publicUrl: string;
  readonly storageProvider: MediaStorageProvider;
  readonly mimeType: string;
  readonly sizeBytes: number;
  readonly width: number | null;
  readonly height: number | null;
  readonly altTextId: string;
  readonly altTextEn: string;
  readonly uploadedById: string;
  readonly createdAt: string;
}

export interface UploadMediaInput {
  readonly fileName: string;
  readonly mimeType: string;
  readonly buffer: Buffer;
  readonly altTextId?: string;
  readonly altTextEn?: string;
}

export interface UpdateMediaAltTextInput {
  readonly id: string;
  readonly altTextId: string;
  readonly altTextEn: string;
}

export const ALLOWED_MEDIA_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "application/pdf",
] as const;

export const MAX_MEDIA_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
