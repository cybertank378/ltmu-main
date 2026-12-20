import { Result, type ResultError } from "@/core/base/Result";
import type { AuthenticatedActor } from "@/security/Permissions";
import { rbacConfig } from "@/security/rbacConfig";

export function isWithinMasjidScope(
  actor: AuthenticatedActor | null,
  targetMasjidId: string | null | undefined,
): boolean {
  if (!actor) {
    return false;
  }

  const config = rbacConfig[actor.role];
  if (config.hasGlobalMasjidScope) {
    return true;
  }

  if (!targetMasjidId || !actor.masjidId) {
    return false;
  }

  return actor.masjidId === targetMasjidId;
}

export function assertMasjidScope(
  actor: AuthenticatedActor | null,
  targetMasjidId: string | null | undefined,
): Result<void, ResultError> {
  if (!actor) {
    return Result.fail({
      code: "UNAUTHORIZED",
      statusCode: 401,
      message: "Autentikasi diperlukan untuk mengakses sumber daya masjid.",
    });
  }

  if (!isWithinMasjidScope(actor, targetMasjidId)) {
    return Result.fail({
      code: "FORBIDDEN",
      statusCode: 403,
      message:
        "Akses ditolak: Anda tidak memiliki izin lintas masjid (isolasi tenant).",
    });
  }

  return Result.ok(undefined);
}
