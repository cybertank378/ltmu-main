import { env } from "@/core/config/env";
import { MediaService } from "@/modules/media/application/services/MediaService";
import { UploadMediaUseCase } from "@/modules/media/application/usecases/UploadMediaUseCase";
import type { MediaStoragePort } from "@/modules/media/domain/interfaces/MediaInterfaces";
import { MediaController } from "@/modules/media/infrastructure/http/MediaController";
import { SharpImageProcessor } from "@/modules/media/infrastructure/processors/SharpImageProcessor";
import { PrismaMediaRepository } from "@/modules/media/infrastructure/repo/PrismaMediaRepository";
import { LocalStorageAdapter } from "@/modules/media/infrastructure/storage/LocalStorageAdapter";
import { S3StorageAdapter } from "@/modules/media/infrastructure/storage/S3StorageAdapter";
import { PrismaAuditLogger } from "@/security/auditLogger";

function resolveMediaStorageAdapter(): MediaStoragePort {
  const rawR2Endpoint = env.R2_ENDPOINT?.trim();
  const r2Endpoint =
    rawR2Endpoint && /^https?:\/\//i.test(rawR2Endpoint)
      ? rawR2Endpoint
      : env.R2_ACCOUNT_ID
        ? `https://${env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`
        : undefined;
  const r2PublicBaseUrl =
    env.R2_PUBLIC_URL ?? process.env.NEXT_PUBLIC_R2_PUBLIC_URL;

  if (
    r2Endpoint &&
    env.R2_BUCKET_NAME &&
    env.R2_ACCESS_KEY_ID &&
    env.R2_SECRET_ACCESS_KEY &&
    r2PublicBaseUrl
  ) {
    return new S3StorageAdapter({
      endpoint: r2Endpoint,
      region: "auto",
      bucket: env.R2_BUCKET_NAME,
      accessKeyId: env.R2_ACCESS_KEY_ID,
      secretAccessKey: env.R2_SECRET_ACCESS_KEY,
      publicBaseUrl: r2PublicBaseUrl,
    });
  }

  if (
    env.S3_ENDPOINT &&
    env.S3_BUCKET &&
    env.S3_ACCESS_KEY_ID &&
    env.S3_SECRET_ACCESS_KEY &&
    env.S3_PUBLIC_BASE_URL
  ) {
    return new S3StorageAdapter({
      endpoint: env.S3_ENDPOINT,
      region: env.S3_REGION,
      bucket: env.S3_BUCKET,
      accessKeyId: env.S3_ACCESS_KEY_ID,
      secretAccessKey: env.S3_SECRET_ACCESS_KEY,
      publicBaseUrl: env.S3_PUBLIC_BASE_URL,
    });
  }

  if (env.NODE_ENV === "production" && env.STORAGE_DRIVER !== "local") {
    throw new Error(
      "Konfigurasi Cloudflare R2 / S3 belum lengkap di produksi (wajib R2_ENDPOINT/R2_ACCOUNT_ID, R2_BUCKET_NAME, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, dan R2_PUBLIC_URL).",
    );
  }

  return new LocalStorageAdapter(env.LOCAL_MEDIA_ROOT);
}

export function createMediaController(): MediaController {
  const repository = new PrismaMediaRepository();
  const storage = resolveMediaStorageAdapter();
  const imageProcessor = new SharpImageProcessor();
  const auditLogger = new PrismaAuditLogger();

  const service = new MediaService({
    repository,
    uploadUseCase: new UploadMediaUseCase({
      repository,
      storage,
      imageProcessor,
      auditLogger,
    }),
  });

  return new MediaController(service);
}
