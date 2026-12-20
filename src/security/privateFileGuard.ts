import path from "node:path";
import { Result, type ResultError } from "@/core/base/Result";
export type DocumentAccessPolicy =
  | "OWNER_ONLY"
  | "MASJID_SCOPE"
  | "ADMIN_ONLY"
  | "AUTHENTICATED";

import type { AuthenticatedActor } from "@/security/Permissions";
import { hasPermission } from "@/security/policyEngine";
import { rbacConfig } from "@/security/rbacConfig";
import { isWithinMasjidScope } from "@/security/scopeGuard";

export interface PrivateDocumentDescriptor {
  readonly id: string;
  readonly storagePath: string;
  readonly fileName: string;
  readonly mimeType: string;
  readonly ownerUserId: string;
  readonly masjidId: string | null;
  readonly accessPolicy: DocumentAccessPolicy;
}

export function canAccessPrivateDocument(
  actor: AuthenticatedActor | null,
  document: PrivateDocumentDescriptor,
): Result<void, ResultError> {
  if (!actor) {
    return Result.fail({
      code: "UNAUTHORIZED",
      statusCode: 401,
      message: "Sesi autentikasi diperlukan untuk mengakses dokumen privat.",
    });
  }

  if (!hasPermission(actor, "file:read_private")) {
    return Result.fail({
      code: "FORBIDDEN",
      statusCode: 403,
      message: "Peran Anda tidak memiliki izin mengakses dokumen privat.",
    });
  }

  const isGlobalAdmin = rbacConfig[actor.role].hasGlobalMasjidScope;
  if (isGlobalAdmin) {
    return Result.ok(undefined);
  }

  if (document.accessPolicy === "ADMIN_ONLY") {
    return Result.fail({
      code: "FORBIDDEN",
      statusCode: 403,
      message: "Dokumen ini hanya dapat diakses oleh Admin LTMNU / SuperAdmin.",
    });
  }

  if (document.accessPolicy === "AUTHENTICATED") {
    return Result.ok(undefined);
  }

  if (document.ownerUserId === actor.userId) {
    return Result.ok(undefined);
  }

  if (
    document.accessPolicy === "MASJID_SCOPE" &&
    document.masjidId &&
    isWithinMasjidScope(actor, document.masjidId)
  ) {
    return Result.ok(undefined);
  }

  return Result.fail({
    code: "FORBIDDEN",
    statusCode: 403,
    message:
      "Akses ditolak: Anda tidak memiliki hak kepemilikan atau cakupan masjid atas dokumen ini.",
  });
}

export function resolveSafePrivateFilePath(
  storageRoot: string,
  relativeStoragePath: string,
): string | null {
  const resolvedRoot = path.resolve(storageRoot);
  const resolvedTarget = path.resolve(resolvedRoot, relativeStoragePath);
  const rootWithSep = resolvedRoot.endsWith(path.sep)
    ? resolvedRoot
    : `${resolvedRoot}${path.sep}`;

  if (
    resolvedTarget !== resolvedRoot &&
    !resolvedTarget.startsWith(rootWithSep)
  ) {
    return null;
  }

  return resolvedTarget;
}
