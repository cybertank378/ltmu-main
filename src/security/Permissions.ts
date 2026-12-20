export const USER_ROLES = [
  "SuperAdmin",
  "AdminLtmnu",
  "PengurusMasjid",
  "BendaharaMasjid",
  "Public",
] as const;

export type UserRole = (typeof USER_ROLES)[number];

export type Permission =
  | "publication:read"
  | "publication:create"
  | "publication:update"
  | "publication:delete"
  | "publication:restore"
  | "campaign:read"
  | "campaign:create"
  | "campaign:approve_claim"
  | "campaign:confirm_handover"
  | "finance:read"
  | "finance:record"
  | "finance:export"
  | "file:read_private"
  | "audit:read"
  | "tenant:manage";

export interface AuthenticatedActor {
  readonly userId: string;
  readonly role: UserRole;
  readonly masjidId: string | null;
  readonly email?: string;
  readonly ipAddress?: string | null;
}

export function isValidUserRole(value: unknown): value is UserRole {
  return (
    typeof value === "string" &&
    (USER_ROLES as readonly string[]).includes(value)
  );
}
