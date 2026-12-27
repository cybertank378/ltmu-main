import type { NextResponse } from "next/server";
import { env } from "@/core/config/env";
import type { AuthSessionDTO } from "@/modules/auth/domain/dto/AuthDTO";

export interface SsoCookieConfig {
  readonly domain: string;
  readonly secure: boolean;
  readonly authCookieName: string;
  readonly refreshCookieName: string;
  readonly accessTokenMaxAgeSeconds: number;
  readonly refreshTokenMaxAgeSeconds: number;
}

export interface SsoCookieAttributes {
  readonly domain?: string;
  readonly httpOnly: true;
  readonly secure: boolean;
  readonly sameSite: "lax";
  readonly path: "/";
  readonly maxAge: number;
}

function isLocalHostname(rawHost: string): boolean {
  const hostname = rawHost.split(":")[0]?.trim().toLowerCase() ?? "";
  return (
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname === "::1" ||
    hostname.endsWith(".localhost")
  );
}

function hostMatchesCookieDomain(rawHost: string, domain: string): boolean {
  const hostname = rawHost.split(":")[0]?.trim().toLowerCase() ?? "";
  const normalizedDomain = domain.replace(/^\./, "").toLowerCase();
  if (!hostname || !normalizedDomain) {
    return false;
  }
  return (
    hostname === normalizedDomain || hostname.endsWith(`.${normalizedDomain}`)
  );
}

export function getDefaultSsoCookieConfig(): SsoCookieConfig {
  return {
    domain: env.SSO_COOKIE_DOMAIN,
    secure: env.SSO_COOKIE_SECURE,
    authCookieName: env.SSO_AUTH_COOKIE_NAME,
    refreshCookieName: env.SSO_REFRESH_COOKIE_NAME,
    accessTokenMaxAgeSeconds: env.SSO_ACCESS_TOKEN_MAX_AGE_SECONDS,
    refreshTokenMaxAgeSeconds: env.SSO_REFRESH_TOKEN_MAX_AGE_SECONDS,
  };
}

export function resolveRequestHost(headers: Headers): string | null {
  const forwarded = headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  if (forwarded && forwarded.length > 0) {
    return forwarded;
  }
  const host = headers.get("host")?.trim();
  return host && host.length > 0 ? host : null;
}

export function buildSsoCookieAttributes(
  maxAge: number,
  config: SsoCookieConfig = getDefaultSsoCookieConfig(),
  requestHost?: string | null,
): SsoCookieAttributes {
  if (requestHost && requestHost.trim().length > 0) {
    const isLocal = isLocalHostname(requestHost);
    const useSharedDomain =
      !isLocal && hostMatchesCookieDomain(requestHost, config.domain);

    if (!useSharedDomain) {
      return {
        httpOnly: true,
        secure: isLocal
          ? false
          : config.secure || process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge,
      };
    }
  }

  return {
    domain: config.domain,
    httpOnly: true,
    secure: config.secure,
    sameSite: "lax",
    path: "/",
    maxAge,
  };
}

export function attachSsoCookies(
  response: NextResponse,
  session: AuthSessionDTO,
  config: SsoCookieConfig = getDefaultSsoCookieConfig(),
  requestHost?: string | null,
): void {
  const accessMaxAge =
    session.expiresIn && session.expiresIn > 0
      ? session.expiresIn
      : config.accessTokenMaxAgeSeconds;

  response.cookies.set(
    config.authCookieName,
    session.accessToken,
    buildSsoCookieAttributes(accessMaxAge, config, requestHost),
  );

  if (session.refreshToken) {
    response.cookies.set(
      config.refreshCookieName,
      session.refreshToken,
      buildSsoCookieAttributes(
        config.refreshTokenMaxAgeSeconds,
        config,
        requestHost,
      ),
    );
  }
}

export function clearSsoCookies(
  response: NextResponse,
  config: SsoCookieConfig = getDefaultSsoCookieConfig(),
  requestHost?: string | null,
): void {
  const expired = buildSsoCookieAttributes(0, config, requestHost);
  response.cookies.set(config.authCookieName, "", expired);
  response.cookies.set(config.refreshCookieName, "", expired);
}
