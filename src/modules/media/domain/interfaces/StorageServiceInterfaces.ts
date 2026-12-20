export interface UploadImageInput {
  readonly buffer: Buffer;
  readonly mimeType: string;
  readonly originalFilename: string;
  readonly folder?: string;
}

export interface UploadedImageResult {
  readonly url: string;
  readonly key: string;
  readonly width: number;
  readonly height: number;
  readonly size: number;
  readonly mimeType: "image/webp";
}

export interface StorageService {
  uploadImage(input: UploadImageInput): Promise<UploadedImageResult>;
  deleteFile(keyOrUrl: string): Promise<void>;
}
