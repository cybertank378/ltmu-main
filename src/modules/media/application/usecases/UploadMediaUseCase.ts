import { randomUUID } from "node:crypto";
import { BaseUseCase } from "@/core/base/BaseUseCase";
import { Result, type ResultError } from "@/core/base/Result";
import {
  type CmsActor,
  CmsAuthorizationPolicy,
} from "@/modules/cms/domain/policies/CmsAuthorizationPolicy";
import {
  ALLOWED_MEDIA_MIME_TYPES,
  MAX_MEDIA_SIZE_BYTES,
  type MediaResponseDTO,
  type UploadMediaInput,
} from "@/modules/media/domain/dto/MediaDTO";
import type {
  ImageProcessorPort,
  MediaRepositoryPort,
  MediaStoragePort,
} from "@/modules/media/domain/interfaces/MediaInterfaces";
import type { AuditLoggerPort } from "@/security/auditLogger";

export interface UploadMediaCommand {
  readonly actor: CmsActor | null;
  readonly payload: UploadMediaInput;
}

function sanitizeBaseFileName(rawName: string): string {
  const withoutExt = rawName.replace(/\.[^.]+$/, "");
  const cleaned = withoutExt
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return cleaned || "media";
}

export class UploadMediaUseCase extends BaseUseCase<
  UploadMediaCommand,
  MediaResponseDTO
> {
  private readonly repository: MediaRepositoryPort;
  private readonly storage: MediaStoragePort;
  private readonly imageProcessor: ImageProcessorPort;
  private readonly auditLogger: AuditLoggerPort;
  private readonly policy = new CmsAuthorizationPolicy();

  public constructor(deps: {
    repository: MediaRepositoryPort;
    storage: MediaStoragePort;
    imageProcessor: ImageProcessorPort;
    auditLogger: AuditLoggerPort;
  }) {
    super();
    this.repository = deps.repository;
    this.storage = deps.storage;
    this.imageProcessor = deps.imageProcessor;
    this.auditLogger = deps.auditLogger;
  }

  public async execute(
    input: UploadMediaCommand,
  ): Promise<Result<MediaResponseDTO, ResultError>> {
    const auth = this.policy.authorize(input.actor, "cms:media:manage");
    if (auth.isFailure || !input.actor) {
      return Result.fail(
        auth.isFailure
          ? auth.getError()
          : { code: "UNAUTHORIZED", statusCode: 401, message: "Unauthorized." },
      );
    }

    if (
      !(ALLOWED_MEDIA_MIME_TYPES as readonly string[]).includes(
        input.payload.mimeType,
      )
    ) {
      return Result.fail({
        code: "UNSUPPORTED_MEDIA_TYPE",
        statusCode: 415,
        message: `Format file ${input.payload.mimeType} tidak didukung.`,
      });
    }

    if (
      input.payload.buffer.byteLength === 0 ||
      input.payload.buffer.byteLength > MAX_MEDIA_SIZE_BYTES
    ) {
      return Result.fail({
        code: "PAYLOAD_TOO_LARGE",
        statusCode: 413,
        message: "Ukuran file harus antara 1 byte hingga 5 MB.",
      });
    }

    const processed = await this.imageProcessor.processToWebpIfImage(
      input.payload.buffer,
      input.payload.mimeType,
    );

    const safeBase = sanitizeBaseFileName(input.payload.fileName);
    const key = `${safeBase}-${randomUUID().slice(0, 8)}.${processed.extension}`;

    const uploaded = await this.storage.upload({
      key,
      buffer: processed.buffer,
      mimeType: processed.mimeType,
    });

    const saved = await this.repository.create({
      fileName: `${safeBase}.${processed.extension}`,
      storageKey: uploaded.storageKey,
      publicUrl: uploaded.publicUrl,
      storageProvider: uploaded.storageProvider,
      mimeType: processed.mimeType,
      sizeBytes: processed.buffer.byteLength,
      width: processed.width,
      height: processed.height,
      altTextId: input.payload.altTextId?.trim() ?? "",
      altTextEn: input.payload.altTextEn?.trim() ?? "",
      uploadedById: input.actor.userId,
    });

    await this.auditLogger.record({
      actorUserId: input.actor.userId,
      action: "CMS_MEDIA_UPLOADED",
      resource: "CmsMedia",
      resourceId: saved.id,
      metadata: {
        fileName: saved.fileName,
        mimeType: saved.mimeType,
        sizeBytes: saved.sizeBytes,
        storageProvider: saved.storageProvider,
      },
    });

    return Result.ok(saved);
  }
}
