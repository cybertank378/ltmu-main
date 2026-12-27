import { type NextRequest, NextResponse } from "next/server";
import { env } from "@/core/config/env";
import type { UserRole } from "@/modules/auth/domain/entities/UserEntity";
import { JoseTokenService } from "@/modules/auth/infrastructure/security/JoseTokenService";
import {
  extractTenantSubdomain,
  parseSafeHostname,
} from "@/modules/tenant/application/services/TenantResolver";
import { isValidTenantSubdomainSlug } from "@/sections/dashboard/premiumBridge";

const AUTH_COOKIE_NAME = env.AUTH_COOKIE_NAME;
const tokenService = new JoseTokenService(env.JWT_SECRET, "8h");

function generateCspNonce(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary);
}

function buildContentSecurityPolicy(nonce: string): string {
  const isProd = process.env.NODE_ENV === "production";
  const directives = [
    "default-src 'self'",
    isProd
      ? `script-src 'self' 'nonce-${nonce}' 'strict-dynamic' https://www.googletagmanager.com https://www.google-analytics.com https://static.cloudflareinsights.com`
      : `script-src 'self' 'nonce-${nonce}' 'strict-dynamic' 'unsafe-eval' https://www.googletagmanager.com https://www.google-analytics.com https://static.cloudflareinsights.com`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://cdn.ltmnukotatangerang.com https://*.ltmnukotatangerang.com https://*.tile.openstreetmap.org https://*.r2.dev https://*.amazonaws.com https://www.googletagmanager.com https://www.google-analytics.com https://*.google-analytics.com",
    "font-src 'self' data:",
    isProd
      ? "connect-src 'self' https://cdn.ltmnukotatangerang.com https://*.tile.openstreetmap.org https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://region1.google-analytics.com https://www.googletagmanager.com https://cloudflareinsights.com https://*.r2.dev https://*.amazonaws.com"
      : "connect-src 'self' https://cdn.ltmnukotatangerang.com https://*.tile.openstreetmap.org https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://region1.google-analytics.com https://www.googletagmanager.com https://cloudflareinsights.com https://*.r2.dev https://*.amazonaws.com ws: wss:",
    "frame-src 'self' https://www.google.com https://maps.google.com",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ];

  if (isProd) {
    directives.push("upgrade-insecure-requests");
  }

  return directives.join("; ");
}

function applySecurityHeaders(
  response: NextResponse,
  cspHeader: string,
): NextResponse {
  response.headers.delete("X-Powered-By");
  response.headers.delete("X-Nextjs-Cache");
  response.headers.delete("X-Nextjs-Prerender");
  response.headers.delete("X-Nextjs-Stale-Time");
  response.headers.delete("X-Nextjs-Postponed");
  response.headers.set("Content-Security-Policy", cspHeader);
  response.headers.set(
    "Strict-Transport-Security",
    "max-age=63072000; includeSubDomains; preload",
  );
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=()",
  );
  return response;
}

function isProtectedDashboardPath(pathname: string): boolean {
  return pathname === "/dashboard" || pathname.startsWith("/dashboard/");
}

function isRoleAllowedForProtectedPath(
  pathname: string,
  role: UserRole,
): boolean {
  if (
    pathname === "/dashboard/settings" ||
    pathname.startsWith("/dashboard/settings/") ||
    pathname === "/dashboard/audit-log" ||
    pathname.startsWith("/dashboard/audit-log/") ||
    pathname === "/dashboard/keamanan" ||
    pathname.startsWith("/dashboard/keamanan/")
  ) {
    return role === "SUPER_ADMIN";
  }

  return role === "SUPER_ADMIN" || role === "ADMIN_LTMNU";
}

export async function proxy(request: NextRequest): Promise<NextResponse> {
  const { pathname } = request.nextUrl;
  const nonce = generateCspNonce();
  const cspHeader = buildContentSecurityPolicy(nonce);

  const rawForwardedHost = request.headers.get("x-forwarded-host");
  const rawHost =
    (rawForwardedHost && rawForwardedHost.trim().length > 0
      ? rawForwardedHost
      : null) ?? request.headers.get("host");
  const safeHost = rawHost ? parseSafeHostname(rawHost) : null;
  if (rawHost && !safeHost) {
    return applySecurityHeaders(
      NextResponse.json(
        {
          success: false,
          error: {
            code: "INVALID_HOST_HEADER",
            message: "Header Host tidak valid.",
          },
        },
        { status: 400 },
      ),
      cspHeader,
    );
  }

  const tenantSubdomain = safeHost ? extractTenantSubdomain(safeHost) : null;
  if (
    tenantSubdomain !== null &&
    !isValidTenantSubdomainSlug(tenantSubdomain)
  ) {
    const unavailableUrl = new URL("/tenant-unavailable", request.url);
    return applySecurityHeaders(
      NextResponse.rewrite(unavailableUrl),
      cspHeader,
    );
  }

  if (isProtectedDashboardPath(pathname)) {
    const authToken =
      request.cookies.get(AUTH_COOKIE_NAME)?.value ??
      request.cookies.get(env.SSO_AUTH_COOKIE_NAME)?.value;
    if (!authToken || authToken.trim().length === 0) {
      const loginUrl = new URL("/login", request.url);
      return applySecurityHeaders(NextResponse.redirect(loginUrl), cspHeader);
    }

    const requiresStrictRoleCheck =
      pathname === "/dashboard/settings" ||
      pathname.startsWith("/dashboard/settings/") ||
      pathname === "/dashboard/audit-log" ||
      pathname.startsWith("/dashboard/audit-log/") ||
      pathname === "/dashboard/keamanan" ||
      pathname.startsWith("/dashboard/keamanan/");

    if (requiresStrictRoleCheck) {
      const sessionPayload = await tokenService.verify(authToken);
      if (
        sessionPayload &&
        !isRoleAllowedForProtectedPath(pathname, sessionPayload.role)
      ) {
        const forbiddenUrl = new URL("/dashboard?error=forbidden", request.url);
        return applySecurityHeaders(
          NextResponse.redirect(forbiddenUrl),
          cspHeader,
        );
      }
      // Jika token tidak terbaca lokal (mis. token SSO Takmir Digital / SESSION_SECRET),
      // teruskan ke Server Component yang menjalankan requireAdminSession(["SUPER_ADMIN"])
      // agar tidak terjadi ping-pong /dashboard/settings -> /login -> /dashboard.
    }
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", cspHeader);
  if (tenantSubdomain) {
    requestHeaders.set("x-tenant-slug", tenantSubdomain);
  }

  return applySecurityHeaders(
    NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    }),
    cspHeader,
  );
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
