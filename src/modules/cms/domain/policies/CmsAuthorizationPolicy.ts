import { Result, type ResultError } from "@/core/base/Result";
import type { UserRole } from "@/security/Permissions";

export type CmsRole = "SUPER_ADMIN" | "EDITOR" | "AUTHOR";

export type CmsPermission =
  | "cms:page:read"
  | "cms:page:write"
  | "cms:page:publish"
  | "cms:page:delete"
  | "cms:media:manage"
  | "cms:revision:rollback"
  | "cms:lead:read"
  | "cms:settings:manage";

export interface CmsActor {
  readonly userId: string;
  readonly cmsRole: CmsRole;
}

const CMS_ROLE_PERMISSIONS: Readonly<
  Record<CmsRole, readonly CmsPermission[]>
> = {
  SUPER_ADMIN: [
    "cms:page:read",
    "cms:page:write",
    "cms:page:publish",
    "cms:page:delete",
    "cms:media:manage",
    "cms:revision:rollback",
    "cms:lead:read",
    "cms:settings:manage",
  ],
  EDITOR: [
    "cms:page:read",
    "cms:page:write",
    "cms:page:publish",
    "cms:page:delete",
    "cms:media:manage",
    "cms:revision:rollback",
    "cms:lead:read",
  ],
  AUTHOR: ["cms:page:read", "cms:page:write", "cms:media:manage"],
};

export function mapPortalRoleToCmsRole(role: UserRole): CmsRole | null {
  switch (role) {
    case "SuperAdmin":
      return "SUPER_ADMIN";
    case "AdminLtmnu":
      return "EDITOR";
    case "PengurusMasjid":
      return "AUTHOR";
    default:
      return null;
  }
}

export class CmsAuthorizationPolicy {
  public hasPermission(
    actor: CmsActor | null,
    permission: CmsPermission,
  ): boolean {
    if (!actor) {
      return false;
    }
    return CMS_ROLE_PERMISSIONS[actor.cmsRole].includes(permission);
  }

  public authorize(
    actor: CmsActor | null,
    permission: CmsPermission,
  ): Result<void, ResultError> {
    if (!actor) {
      return Result.fail({
        code: "UNAUTHORIZED",
        statusCode: 401,
        message: "Autentikasi CMS diperlukan.",
      });
    }

    if (!this.hasPermission(actor, permission)) {
      return Result.fail({
        code: "FORBIDDEN",
        statusCode: 403,
        message: `Peran CMS ${actor.cmsRole} tidak memiliki izin untuk aksi ${permission}.`,
      });
    }

    return Result.ok(undefined);
  }
}
