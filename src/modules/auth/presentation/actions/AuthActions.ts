"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { env } from "@/core/config/env";
import { logger } from "@/libs/logger";
import { AuthProxyService } from "@/modules/auth/application/services/AuthProxyService";
import {
  buildSsoCookieAttributes,
  getDefaultSsoCookieConfig,
} from "@/modules/auth/infrastructure/http/ssoCookie";
import { TakmirAuthAdapter } from "@/modules/auth/infrastructure/http/TakmirAuthAdapter";
import { loginSchema } from "@/modules/auth/infrastructure/validators/adminLogin.validator";
import {
  extractClientIpFromHeaders,
  loginRateLimiter,
} from "@/security/slidingWindowRateLimiter";

const SESSION_MAX_AGE_SECONDS = 24 * 60 * 60;

export interface LoginActionState {
  readonly ok: boolean;
  readonly message: string | null;
  readonly fieldErrors?: {
    readonly identifier?: string;
    readonly password?: string;
  };
}

function createAuthProxyService(): AuthProxyService {
  const upstreamClient = new TakmirAuthAdapter(env.TAKMIR_API_BASE_URL);
  return new AuthProxyService(upstreamClient);
}

export async function loginAction(
  _previousState: LoginActionState,
  formData: FormData,
): Promise<LoginActionState> {
  const parsed = loginSchema.safeParse({
    identifier: String(formData.get("identifier") ?? ""),
    password: String(formData.get("password") ?? ""),
  });

  if (!parsed.success) {
    const flattened = parsed.error.flatten().fieldErrors;
    return {
      ok: false,
      message: "Periksa kembali username/email dan kata sandi Anda.",
      fieldErrors: {
        identifier: flattened.identifier?.[0],
        password: flattened.password?.[0],
      },
    };
  }

  const reqHeaders = await headers();
  const clientIp = extractClientIpFromHeaders(reqHeaders);
  const rateLimitKey = `login:${clientIp}:${parsed.data.identifier.toLowerCase()}`;
  const quota = loginRateLimiter.consume(rateLimitKey);

  if (!quota.allowed) {
    logger.warn("auth_login_rate_limited", {
      clientIp,
      retryAfterSeconds: quota.retryAfterSeconds,
    });
    return {
      ok: false,
      message: `Terlalu banyak percobaan login. Silakan coba lagi dalam ${Math.ceil(quota.retryAfterSeconds / 60)} menit.`,
    };
  }

  try {
    const authService = createAuthProxyService();
    const result = await authService.login({
      identifier: parsed.data.identifier,
      password: parsed.data.password,
    });

    if (result.isFailure) {
      logger.warn("auth_login_failed", {
        clientIp,
        reason: result.getError().code,
      });
      return {
        ok: false,
        message:
          result.getError().message ||
          "Autentikasi gagal melalui API Takmir Digital.",
      };
    }

    loginRateLimiter.reset(rateLimitKey);

    const session = result.getValue();
    const cookieStore = await cookies();
    const ssoConfig = getDefaultSsoCookieConfig();
    const requestHost = reqHeaders.get("host");
    const accessMaxAge =
      session.expiresIn && session.expiresIn > 0
        ? session.expiresIn
        : SESSION_MAX_AGE_SECONDS;

    cookieStore.set(
      ssoConfig.authCookieName,
      session.accessToken,
      buildSsoCookieAttributes(accessMaxAge, ssoConfig, requestHost),
    );

    if (session.refreshToken) {
      cookieStore.set(
        ssoConfig.refreshCookieName,
        session.refreshToken,
        buildSsoCookieAttributes(
          ssoConfig.refreshTokenMaxAgeSeconds,
          ssoConfig,
          requestHost,
        ),
      );
    }
  } catch {
    return {
      ok: false,
      message: `Tidak dapat terhubung ke layanan autentikasi (${env.TAKMIR_API_BASE_URL}). Pastikan server API berjalan.`,
    };
  }

  redirect("/dashboard");
}

export async function logoutAction(): Promise<void> {
  const cookieStore = await cookies();
  const reqHeaders = await headers();
  const ssoConfig = getDefaultSsoCookieConfig();
  const requestHost = reqHeaders.get("host");
  const accessToken = cookieStore.get(ssoConfig.authCookieName)?.value;
  const refreshToken = cookieStore.get(ssoConfig.refreshCookieName)?.value;

  try {
    const authService = createAuthProxyService();
    await authService.logout({ accessToken, refreshToken });
  } catch {
    // Tetap bersihkan cookie lokal meskipun upstream tidak terjangkau
  }

  const expiredAttrs = buildSsoCookieAttributes(0, ssoConfig, requestHost);
  cookieStore.set(ssoConfig.authCookieName, "", expiredAttrs);
  cookieStore.set(ssoConfig.refreshCookieName, "", expiredAttrs);
  redirect("/login");
}
