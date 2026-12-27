import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { env } from "@/core/config/env";
import { AuthProxyService } from "@/modules/auth/application/services/AuthProxyService";
import type { UserRole } from "@/modules/auth/domain/entities/UserEntity";
import { TakmirAuthAdapter } from "@/modules/auth/infrastructure/http/TakmirAuthAdapter";
import {
  JoseTokenService,
  normalizeCmsRole,
} from "@/modules/auth/infrastructure/security/JoseTokenService";

export interface AdminSessionActor {
  readonly id: string;
  readonly email: string;
  readonly role: UserRole;
  readonly masjidId?: string | null;
}

const tokenService = new JoseTokenService(env.JWT_SECRET, "8h");

function createAuthProxyService(): AuthProxyService {
  const upstreamClient = new TakmirAuthAdapter(env.TAKMIR_API_BASE_URL, 5_000);
  return new AuthProxyService(upstreamClient);
}

export async function getAdminSession(): Promise<AdminSessionActor | null> {
  const cookieStore = await cookies();
  const token =
    cookieStore.get(env.AUTH_COOKIE_NAME)?.value ??
    cookieStore.get(env.SSO_AUTH_COOKIE_NAME)?.value;
  if (!token || token.trim().length === 0) {
    return null;
  }

  const localPayload = await tokenService.verify(token);

  // Sync & enrich session with upstream Takmir Digital SSO (/api/auth/me)
  const upstreamResult = await createAuthProxyService().me(token);
  if (upstreamResult.isSuccess) {
    const upstreamUser = upstreamResult.getValue();
    const mappedRole =
      normalizeCmsRole(upstreamUser.role) ?? localPayload?.role ?? null;
    if (!mappedRole) {
      return null;
    }

    return {
      id: upstreamUser.id,
      email: upstreamUser.email,
      role: mappedRole,
      masjidId: upstreamUser.masjidId ?? null,
    };
  }

  // If Takmir Digital explicitly rejects the session (revoked/expired/inactive), honor it immediately
  const upstreamError = upstreamResult.getError();
  if (upstreamError.statusCode === 401 || upstreamError.statusCode === 403) {
    return null;
  }

  // Graceful fallback when upstream is temporarily unreachable but local JWT signature is valid
  if (!localPayload) {
    return null;
  }

  return {
    id: localPayload.sub,
    email: localPayload.email || localPayload.sub,
    role: localPayload.role,
  };
}

export async function requireAdminSession(
  allowedRoles?: readonly UserRole[],
): Promise<AdminSessionActor> {
  const actor = await getAdminSession();
  if (!actor) {
    redirect("/login");
  }

  if (
    allowedRoles &&
    allowedRoles.length > 0 &&
    !allowedRoles.includes(actor.role)
  ) {
    redirect("/dashboard?error=forbidden");
  }

  return actor;
}
