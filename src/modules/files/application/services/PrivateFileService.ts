import { readFile } from "node:fs/promises";
import { Result, type ResultError } from "@/core/base/Result";
import { env } from "@/core/config/env";
import type { PrivateFileRepositoryPort } from "@/modules/files/infrastructure/repo/PrivateFileRepository";
import type { AuditLoggerPort } from "@/security/auditLogger";
import type { AuthenticatedActor } from "@/security/Permissions";
import {
  canAccessPrivateDocument,
  resolveSafePrivateFilePath,
} from "@/security/privateFileGuard";

export interface StreamPrivateFileOutput {
  readonly buffer: Buffer;
  readonly mimeType: string;
  readonly safeFileName: string;
}

export class PrivateFileService {
  private readonly repository: PrivateFileRepositoryPort;
  private readonly auditLogger: AuditLoggerPort;

  public constructor(
    repository: PrivateFileRepositoryPort,
    auditLogger: AuditLoggerPort,
  ) {
    this.repository = repository;
    this.auditLogger = auditLogger;
  }

  public async readPrivateDocument(
    actor: AuthenticatedActor | null,
    documentId: string,
  ): Promise<Result<StreamPrivateFileOutput, ResultError>> {
    if (!actor) {
      return Result.fail({
        code: "UNAUTHORIZED",
        statusCode: 401,
        message: "Sesi autentikasi diperlukan untuk mengakses dokumen privat.",
      });
    }

    if (!documentId.trim()) {
      return Result.fail({
        code: "BAD_REQUEST",
        statusCode: 400,
        message: "ID dokumen tidak valid.",
      });
    }

    const document = await this.repository.findById(documentId);
    if (!document) {
      return Result.fail({
        code: "NOT_FOUND",
        statusCode: 404,
        message: "Dokumen tidak ditemukan.",
      });
    }

    const accessResult = canAccessPrivateDocument(actor, document);
    if (accessResult.isFailure) {
      return Result.fail(accessResult.getError());
    }

    const safePath = resolveSafePrivateFilePath(
      env.PRIVATE_STORAGE_ROOT,
      document.storagePath,
    );
    if (!safePath) {
      return Result.fail({
        code: "FORBIDDEN",
        statusCode: 403,
        message: "Jalur penyimpanan dokumen tidak valid.",
      });
    }

    try {
      const buffer = await readFile(safePath);
      await this.auditLogger.record({
        actorUserId: actor.userId,
        masjidId: document.masjidId ?? actor.masjidId,
        action: "PRIVATE_FILE_READ",
        resource: "PrivateDocument",
        resourceId: document.id,
        ipAddress: actor.ipAddress,
        metadata: {
          fileName: document.fileName,
          mimeType: document.mimeType,
        },
      });

      return Result.ok({
        buffer,
        mimeType: document.mimeType,
        safeFileName: document.fileName.replace(/[^a-zA-Z0-9._-]/g, "_"),
      });
    } catch {
      return Result.fail({
        code: "NOT_FOUND",
        statusCode: 404,
        message: "Berkas fisik tidak ditemukan di penyimpanan privat.",
      });
    }
  }
}
