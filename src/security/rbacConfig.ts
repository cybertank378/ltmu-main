import type { Permission, UserRole } from "@/security/Permissions";

export interface RolePolicyConfig {
  readonly permissions: readonly Permission[];
  readonly hasGlobalMasjidScope: boolean;
  readonly allowedDashboardPrefixes: readonly string[];
}

export const rbacConfig: Readonly<Record<UserRole, RolePolicyConfig>> = {
  SuperAdmin: {
    hasGlobalMasjidScope: true,
    allowedDashboardPrefixes: ["/dashboard"],
    permissions: [
      "publication:read",
      "publication:create",
      "publication:update",
      "publication:delete",
      "publication:restore",
      "campaign:read",
      "campaign:create",
      "campaign:approve_claim",
      "campaign:confirm_handover",
      "finance:read",
      "finance:record",
      "finance:export",
      "file:read_private",
      "audit:read",
      "tenant:manage",
    ],
  },
  AdminLtmnu: {
    hasGlobalMasjidScope: true,
    allowedDashboardPrefixes: [
      "/dashboard",
      "/dashboard/publications",
      "/dashboard/crowdfunding",
      "/dashboard/directory",
      "/dashboard/audit",
    ],
    permissions: [
      "publication:read",
      "publication:create",
      "publication:update",
      "publication:delete",
      "publication:restore",
      "campaign:read",
      "campaign:create",
      "campaign:approve_claim",
      "campaign:confirm_handover",
      "file:read_private",
      "audit:read",
    ],
  },
  PengurusMasjid: {
    hasGlobalMasjidScope: false,
    allowedDashboardPrefixes: [
      "/dashboard",
      "/dashboard/crowdfunding",
      "/dashboard/finance",
      "/dashboard/assets",
    ],
    permissions: [
      "publication:read",
      "campaign:read",
      "campaign:create",
      "campaign:approve_claim",
      "campaign:confirm_handover",
      "finance:read",
      "finance:record",
      "finance:export",
      "file:read_private",
    ],
  },
  BendaharaMasjid: {
    hasGlobalMasjidScope: false,
    allowedDashboardPrefixes: ["/dashboard", "/dashboard/finance"],
    permissions: [
      "publication:read",
      "campaign:read",
      "finance:read",
      "finance:record",
      "finance:export",
      "file:read_private",
    ],
  },
  Public: {
    hasGlobalMasjidScope: false,
    allowedDashboardPrefixes: [],
    permissions: ["publication:read", "campaign:read"],
  },
};
