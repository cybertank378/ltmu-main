import type { UserRole } from "@/security/Permissions";
import { rbacConfig } from "@/security/rbacConfig";

export type GuardedResource =
  | "publication"
  | "campaign"
  | "finance_ledger"
  | "goods_claim";

const ALLOWED_FIELDS_MATRIX: Readonly<
  Record<
    GuardedResource,
    Readonly<Partial<Record<UserRole, readonly string[]>>>
  >
> = {
  publication: {
    SuperAdmin: [
      "title",
      "slug",
      "excerpt",
      "content",
      "category",
      "coverImage",
      "status",
    ],
    AdminLtmnu: [
      "title",
      "slug",
      "excerpt",
      "content",
      "category",
      "coverImage",
      "status",
    ],
  },
  campaign: {
    SuperAdmin: [
      "type",
      "title",
      "slug",
      "description",
      "targetAmount",
      "status",
    ],
    AdminLtmnu: [
      "type",
      "title",
      "slug",
      "description",
      "targetAmount",
      "status",
    ],
    PengurusMasjid: ["type", "title", "description", "targetAmount"],
  },
  goods_claim: {
    SuperAdmin: ["qtyRequested", "notes", "status", "handoverDocumentId"],
    AdminLtmnu: ["qtyRequested", "notes", "status", "handoverDocumentId"],
    PengurusMasjid: ["qtyRequested", "notes", "handoverDocumentId"],
  },
  finance_ledger: {
    SuperAdmin: [
      "walletType",
      "type",
      "amount",
      "category",
      "description",
      "proofDocId",
      "transactionDate",
    ],
    PengurusMasjid: [
      "walletType",
      "type",
      "amount",
      "category",
      "description",
      "proofDocId",
      "transactionDate",
    ],
    BendaharaMasjid: [
      "walletType",
      "type",
      "amount",
      "category",
      "description",
      "proofDocId",
      "transactionDate",
    ],
  },
};

export function pickAllowedFields<T extends Record<string, unknown>>(
  payload: T,
  allowedKeys: readonly string[],
): Record<string, unknown> {
  const allowedSet = new Set(allowedKeys);
  const filtered: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(payload)) {
    if (allowedSet.has(key)) {
      filtered[key] = value;
    }
  }

  return filtered;
}

export function filterFieldsByRole(
  role: UserRole,
  resource: GuardedResource,
  payload: Record<string, unknown>,
): Record<string, unknown> {
  const allowedKeys = ALLOWED_FIELDS_MATRIX[resource][role] ?? [];
  return pickAllowedFields(payload, allowedKeys);
}

export function canAccessRoute(role: UserRole, pathname: string): boolean {
  if (role === "SuperAdmin") {
    return pathname === "/dashboard" || pathname.startsWith("/dashboard/");
  }

  const prefixes = rbacConfig[role].allowedDashboardPrefixes;
  if (prefixes.length === 0) {
    return false;
  }

  return prefixes.some((prefix) => {
    if (prefix === "/dashboard") {
      return pathname === "/dashboard";
    }
    return pathname === prefix || pathname.startsWith(`${prefix}/`);
  });
}
