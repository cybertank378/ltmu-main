interface UserLookupDelegate {
  findUnique(args: {
    where: { id: string };
    select: { id: true };
  }): Promise<{ id: string } | null>;
  findFirst(args: {
    where: { role: { in: ("SUPER_ADMIN" | "ADMIN_LTMNU")[] } };
    orderBy: { createdAt: "asc" };
    select: { id: true };
  }): Promise<{ id: string } | null>;
  upsert(args: {
    where: { email: string };
    update: Record<string, never>;
    create: {
      id: string;
      name: string;
      email: string;
      passwordHash: string;
      role: "SUPER_ADMIN" | "ADMIN_LTMNU";
      isActive: boolean;
    };
    select: { id: true };
  }): Promise<{ id: string }>;
}

export interface UserLookupClient {
  readonly user: UserLookupDelegate;
}

/**
 * Menyelesaikan ID user lokal untuk kolom foreign key ke tabel `User`.
 * Karena autentikasi admin berasal dari SSO Takmir Digital, ID aktor belum tentu
 * terdaftar secara lokal; fallback ke admin lokal atau buat shadow record non-password.
 */
export async function resolveLocalUserId(
  client: UserLookupClient,
  preferredUserId: string,
): Promise<string> {
  const directUser = await client.user.findUnique({
    where: { id: preferredUserId },
    select: { id: true },
  });
  if (directUser) {
    return directUser.id;
  }

  const fallbackAdmin = await client.user.findFirst({
    where: {
      role: { in: ["SUPER_ADMIN", "ADMIN_LTMNU"] },
    },
    orderBy: { createdAt: "asc" },
    select: { id: true },
  });
  if (fallbackAdmin) {
    return fallbackAdmin.id;
  }

  const shadowEmail = `sso-${preferredUserId}@ltmnukotatangerang.local`;
  const shadowUser = await client.user.upsert({
    where: { email: shadowEmail },
    update: {},
    create: {
      id: preferredUserId,
      name: "Admin SSO LTMNU",
      email: shadowEmail,
      passwordHash: "!sso-managed-account!",
      role: "ADMIN_LTMNU",
      isActive: true,
    },
    select: { id: true },
  });
  return shadowUser.id;
}
