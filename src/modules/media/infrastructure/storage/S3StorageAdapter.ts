import {
  DeleteObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import type {
  MediaStoragePort,
  StorageUploadResult,
} from "@/modules/media/domain/interfaces/MediaInterfaces";

export interface S3StorageConfig {
  readonly endpoint: string;
  readonly region: string;
  readonly bucket: string;
  readonly accessKeyId: string;
  readonly secretAccessKey: string;
  readonly publicBaseUrl: string;
}

export class S3StorageAdapter implements MediaStoragePort {
  private readonly client: S3Client;
  private readonly bucket: string;
  private readonly publicBaseUrl: string;

  public constructor(config: S3StorageConfig) {
    this.bucket = config.bucket;
    this.publicBaseUrl = config.publicBaseUrl.replace(/\/+$/, "");
    this.client = new S3Client({
      region: config.region,
      endpoint: config.endpoint,
      credentials: {
        accessKeyId: config.accessKeyId,
        secretAccessKey: config.secretAccessKey,
      },
    });
  }

  public async upload(params: {
    readonly key: string;
    readonly buffer: Buffer;
    readonly mimeType: string;
  }): Promise<StorageUploadResult> {
    const storageKey = `cms/${params.key.replace(/^\/+/, "")}`;

    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: storageKey,
        Body: params.buffer,
        ContentType: params.mimeType,
        CacheControl: "public, max-age=31536000, immutable",
      }),
    );

    return {
      storageKey,
      publicUrl: `${this.publicBaseUrl}/${storageKey}`,
      storageProvider: "S3",
    };
  }

  public async delete(storageKey: string): Promise<void> {
    await this.client.send(
      new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: storageKey,
      }),
    );
  }
}
