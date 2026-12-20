import {
  DeleteObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import type {
  StorageService,
  UploadedImageResult,
  UploadImageInput,
} from "@/modules/media/domain/interfaces/StorageServiceInterfaces";
import {
  processImageToWebp,
  sanitizeFolder,
} from "@/modules/media/infrastructure/processors/WebpImageProcessor";

export interface S3StorageConfig {
  readonly endpoint?: string;
  readonly region: string;
  readonly bucket: string;
  readonly accessKeyId: string;
  readonly secretAccessKey: string;
  readonly publicUrl: string;
}

export class S3StorageAdapter implements StorageService {
  private readonly client: S3Client;
  private readonly bucket: string;
  private readonly publicUrl: string;

  public constructor(config: S3StorageConfig) {
    this.bucket = config.bucket;
    this.publicUrl = config.publicUrl.replace(/\/+$/, "");
    this.client = new S3Client({
      region: config.region,
      ...(config.endpoint ? { endpoint: config.endpoint } : {}),
      credentials: {
        accessKeyId: config.accessKeyId,
        secretAccessKey: config.secretAccessKey,
      },
    });
  }

  public async uploadImage(
    input: UploadImageInput,
  ): Promise<UploadedImageResult> {
    const processed = await processImageToWebp(
      input.buffer,
      input.mimeType,
      input.originalFilename,
    );
    const folder = sanitizeFolder(input.folder);
    const key = `${folder}/${processed.fileName}`;

    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: processed.buffer,
        ContentType: "image/webp",
        CacheControl: "public, max-age=31536000, immutable",
      }),
    );

    return {
      url: `${this.publicUrl}/${key}`,
      key,
      width: processed.width,
      height: processed.height,
      size: processed.size,
      mimeType: "image/webp",
    };
  }

  public async deleteFile(keyOrUrl: string): Promise<void> {
    const key = keyOrUrl.startsWith(this.publicUrl)
      ? keyOrUrl.slice(this.publicUrl.length).replace(/^\/+/, "")
      : keyOrUrl.replace(/^\/+/, "");

    if (!key) {
      return;
    }

    await this.client.send(
      new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: key,
      }),
    );
  }
}
