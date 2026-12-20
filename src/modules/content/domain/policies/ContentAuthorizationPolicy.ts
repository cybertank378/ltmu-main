import type { ContentActorContext } from "@/modules/content/domain/interfaces/ContentInterfaces";

const ADMIN_EDITOR_ROLES: ReadonlySet<string> = new Set([
  "SUPER_ADMIN",
  "SuperAdmin",
  "EDITOR",
  "ADMIN_LTMNU",
  "AdminLtmnu",
]);

const AUTHOR_ROLES: ReadonlySet<string> = new Set([
  ...ADMIN_EDITOR_ROLES,
  "AUTHOR",
]);

export class ContentAuthorizationPolicy {
  public canRead(actor: ContentActorContext | null): boolean {
    return actor !== null && AUTHOR_ROLES.has(actor.role);
  }

  public canCreate(actor: ContentActorContext): boolean {
    return AUTHOR_ROLES.has(actor.role);
  }

  public canPublish(actor: ContentActorContext): boolean {
    return ADMIN_EDITOR_ROLES.has(actor.role);
  }

  public canUpdate(actor: ContentActorContext, ownerUserId: string): boolean {
    if (ADMIN_EDITOR_ROLES.has(actor.role)) {
      return true;
    }
    return actor.role === "AUTHOR" && actor.userId === ownerUserId;
  }

  public canDelete(actor: ContentActorContext): boolean {
    return ADMIN_EDITOR_ROLES.has(actor.role);
  }

  public canRestore(actor: ContentActorContext): boolean {
    return ADMIN_EDITOR_ROLES.has(actor.role);
  }
}
