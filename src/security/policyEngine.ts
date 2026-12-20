import { Result, type ResultError } from "@/core/base/Result";
import type { AuthenticatedActor, Permission } from "@/security/Permissions";
import { rbacConfig } from "@/security/rbacConfig";
import { isWithinMasjidScope } from "@/security/scopeGuard";

export interface PolicyEvaluationContext {
  readonly targetMasjidId?: string | null;
  readonly ownerUserId?: string | null;
}

export function hasPermission(
  actor: AuthenticatedActor | null,
  permission: Permission,
): boolean {
  if (!actor) {
    return false;
  }
  return rbacConfig[actor.role].permissions.includes(permission);
}

export function evaluatePolicy(
  actor: AuthenticatedActor | null,
  permission: Permission,
  context?: PolicyEvaluationContext,
): Result<void, ResultError> {
  if (!actor) {
    return Result.fail({
      code: "UNAUTHORIZED",
      statusCode: 401,
      message: "Sesi autentikasi tidak ditemukan.",
    });
  }

  if (!hasPermission(actor, permission)) {
    return Result.fail({
      code: "FORBIDDEN",
      statusCode: 403,
      message: `Peran ${actor.role} tidak memiliki izin untuk aksi ${permission}.`,
    });
  }

  if (context?.targetMasjidId !== undefined) {
    const scopeAllowed = isWithinMasjidScope(actor, context.targetMasjidId);
    if (!scopeAllowed) {
      return Result.fail({
        code: "FORBIDDEN",
        statusCode: 403,
        message: "Akses ditolak: aksi berada di luar cakupan masjid Anda.",
      });
    }
  }

  if (
    context?.ownerUserId &&
    !rbacConfig[actor.role].hasGlobalMasjidScope &&
    actor.userId !== context.ownerUserId
  ) {
    return Result.fail({
      code: "FORBIDDEN",
      statusCode: 403,
      message: "Akses ditolak: Anda bukan pemilik sumber daya ini.",
    });
  }

  return Result.ok(undefined);
}
