import type {
  MediaResponseDTO,
  MediaStorageProvider,
} from "@/modules/media/domain/dto/MediaDTO";

export interface ProcessedImageResult {
  readonly buffer: Buffer;
  readonly mimeType: string;
  readonly extension: string;
  readonly width: number | null;
  readonly height: number | null;
}

export interface ImageProcessorPort {
  processToWebpIfImage(
    buffer: Buffer,
    mimeType: string,
  ): Promise<ProcessedImageResult>;
}

export interface StorageUploadResult {
  readonly storageKey: string;
  readonly publicUrl: string;
  readonly storageProvider: MediaStorageProvider;
}

export interface MediaStoragePort {
  upload(params: {
    readonly key: string;
    readonly buffer: Buffer;
    readonly mimeType: string;
  }): Promise<StorageUploadResult>;
  delete(storageKey: string): Promise<void>;
}

export interface MediaRepositoryPort {
  create(data: {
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
  }): Promise<MediaResponseDTO>;
  list(search?: string): Promise<readonly MediaResponseDTO[]>;
  updateAltText(
    id: string,
    altTextId: string,
    altTextEn: string,
  ): Promise<MediaResponseDTO | null>;
}
