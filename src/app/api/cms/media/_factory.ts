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
