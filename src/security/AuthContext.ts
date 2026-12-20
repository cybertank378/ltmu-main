import { jwtVerify } from "jose";
import type { NextRequest } from "next/server";
import { env } from "@/core/env";
import {
  type AuthenticatedActor,
  isValidUserRole,
  type UserRole,
} from "@/security/Permissions";
import { extractClientIp } from "@/security/rateLimiter";

const SECURITY_ROLE_ALIASES: Readonly<Record<string, UserRole>> = {
  SUPER_ADMIN: "SuperAdmin",
  ADMIN_LTMNU: "AdminLtmnu",
  EDITOR: "AdminLtmnu",
  BENDAHARA: "BendaharaMasjid",
  PENGURUS_MASJID: "PengurusMasjid",
  AUTHOR: "PengurusMasjid",
};

function normalizeSecurityRole(value: unknown): UserRole | null {
  if (isValidUserRole(value)) {
    return value;
  }
  if (typeof value === "string" && value in SECURITY_ROLE_ALIASES) {
    return SECURITY_ROLE_ALIASES[value] ?? null;
  }
  return null;
}

export async function verifySessionToken(
  token: string | undefined,
  ipAddress: string | null = null,
): Promise<AuthenticatedActor | null> {
  if (!token || token.trim().length === 0) {
    return null;
  }

  const secret = env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    return null;
  }

  try {
    const key = new TextEncoder().encode(secret);
    const { payload } = await jwtVerify(token, key, {
      algorithms: ["HS256"],
    });

    const normalizedRole = normalizeSecurityRole(payload.role);
    if (typeof payload.sub !== "string" || !normalizedRole) {
      return null;
    }

    const rawMasjidId = payload.mosqueId ?? payload.masjidId;
    const masjidId =
      typeof rawMasjidId === "string" && rawMasjidId.trim().length > 0
        ? rawMasjidId
        : null;

    return {
      userId: payload.sub,
      role: normalizedRole,
      masjidId,
      ...(typeof payload.email === "string" ? { email: payload.email } : {}),
      ipAddress,
    };
  } catch {
    return null;
  }
}

export async function getAuthenticatedActorFromRequest(
  request: NextRequest,
): Promise<AuthenticatedActor | null> {
  const token = request.cookies.get(env.SSO_AUTH_COOKIE_NAME)?.value;
  const ipAddress = extractClientIp(request.headers);
  return verifySessionToken(token, ipAddress);
}
