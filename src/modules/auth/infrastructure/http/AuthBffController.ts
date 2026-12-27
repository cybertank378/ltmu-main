import { type NextRequest, NextResponse } from "next/server";
import { BaseController } from "@/core/base/BaseController";
import { env } from "@/core/config/env";
import type { AuthProxyService } from "@/modules/auth/application/services/AuthProxyService";
import {
  attachSsoCookies,
  clearSsoCookies,
  resolveRequestHost,
} from "@/modules/auth/infrastructure/http/ssoCookie";
import {
  changePasswordSchema,
  forgotPasswordSchema,
  formatZodIssues,
  loginSchema,
  refreshTokenSchema,
  registerSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from "@/modules/auth/infrastructure/validators/authValidators";
import { authRateLimiters, extractClientIp } from "@/security/rateLimiter";
import { isAllowedMutationOrigin } from "@/shared/lib/api/apiCsrf";

async function parseJsonBody(request: NextRequest): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

export class AuthBffController extends BaseController {
  private readonly authService: AuthProxyService;

  public constructor(authService: AuthProxyService) {
    super();
    this.authService = authService;
  }

  private guardMutation(
    request: NextRequest,
    limiterKey?: keyof typeof authRateLimiters,
  ): NextResponse | null {
    if (!isAllowedMutationOrigin(request)) {
      return this.forbidden("Origin permintaan tidak diizinkan (CSRF check).");
    }

    if (limiterKey) {
      const ip = extractClientIp(request.headers);
      const status = authRateLimiters[limiterKey].consume(ip);
      if (!status.allowed) {
        return NextResponse.json(
          {
            success: false,
            error: {
              code: "TOO_MANY_REQUESTS",
              message:
                "Terlalu banyak percobaan. Silakan coba beberapa saat lagi.",
            },
          },
          {
            status: 429,
            headers: {
              "Retry-After": String(status.retryAfterSeconds),
            },
          },
        );
      }
    }

    return null;
  }

  public async login(request: NextRequest): Promise<NextResponse> {
    const blocked = this.guardMutation(request, "login");
    if (blocked) {
      return blocked;
    }
    const rawBody = await parseJsonBody(request);
    if (rawBody === null) {
      return this.badRequest("Body JSON tidak valid.");
    }

    const parsed = loginSchema.safeParse(rawBody);
    if (!parsed.success) {
      return this.unprocessableEntity(
        "Validasi login gagal.",
        formatZodIssues(parsed.error),
      );
    }

    const result = await this.authService.login(parsed.data);
    if (result.isFailure) {
      return this.fail(result.getError());
    }

    const session = result.getValue();
    const response = this.ok({
      authenticated: true,
      ...(session.user ? { user: session.user } : {}),
    });
    attachSsoCookies(
      response,
      session,
      undefined,
      resolveRequestHost(request.headers),
    );
    return response;
  }

  public async register(request: NextRequest): Promise<NextResponse> {
    const blocked = this.guardMutation(request, "register");
    if (blocked) {
      return blocked;
    }
    const rawBody = await parseJsonBody(request);
    if (rawBody === null) {
      return this.badRequest("Body JSON tidak valid.");
    }

    const parsed = registerSchema.safeParse(rawBody);
    if (!parsed.success) {
      return this.unprocessableEntity(
        "Validasi registrasi gagal.",
        formatZodIssues(parsed.error),
      );
    }

    const result = await this.authService.register(parsed.data);
    if (result.isFailure) {
      return this.fail(result.getError());
    }

    const data = result.getValue();
    const response = this.created({
      message: data.message,
      ...(data.session?.user ? { user: data.session.user } : {}),
    });

    if (data.session) {
      attachSsoCookies(
        response,
        data.session,
        undefined,
        resolveRequestHost(request.headers),
      );
    }

    return response;
  }

  public async refreshToken(request: NextRequest): Promise<NextResponse> {
    const blocked = this.guardMutation(request, "refreshToken");
    if (blocked) {
      return blocked;
    }
    const rawBody = (await parseJsonBody(request)) ?? {};
    const parsed = refreshTokenSchema.safeParse(rawBody);
    const cookieToken = request.cookies.get(env.SSO_REFRESH_COOKIE_NAME)?.value;
    const token =
      (parsed.success ? parsed.data.refreshToken : undefined) ?? cookieToken;

    if (!token) {
      return this.unauthorized("Refresh token tidak ditemukan.");
    }

    const requestHost = resolveRequestHost(request.headers);
    const result = await this.authService.refreshToken({ refreshToken: token });
    if (result.isFailure) {
      const errorResponse = this.fail(result.getError());
      if (result.getError().statusCode === 401) {
        clearSsoCookies(errorResponse, undefined, requestHost);
      }
      return errorResponse;
    }

    const session = result.getValue();
    const response = this.ok({
      refreshed: true,
      ...(session.user ? { user: session.user } : {}),
    });
    attachSsoCookies(response, session, undefined, requestHost);
    return response;
  }

  public async verifyEmail(request: NextRequest): Promise<NextResponse> {
    const blocked = this.guardMutation(request, "verifyEmail");
    if (blocked) {
      return blocked;
    }
    const rawBody = await parseJsonBody(request);
    if (rawBody === null) {
      return this.badRequest("Body JSON tidak valid.");
    }

    const parsed = verifyEmailSchema.safeParse(rawBody);
    if (!parsed.success) {
      return this.unprocessableEntity(
        "Validasi verifikasi email gagal.",
        formatZodIssues(parsed.error),
      );
    }

    const result = await this.authService.verifyEmail(parsed.data);
    if (result.isFailure) {
      return this.fail(result.getError());
    }

    return this.ok(result.getValue());
  }

  public async forgotPassword(request: NextRequest): Promise<NextResponse> {
    const blocked = this.guardMutation(request, "forgotPassword");
    if (blocked) {
      return blocked;
    }
    const rawBody = await parseJsonBody(request);
    if (rawBody === null) {
      return this.badRequest("Body JSON tidak valid.");
    }

    const parsed = forgotPasswordSchema.safeParse(rawBody);
    if (!parsed.success) {
      return this.unprocessableEntity(
        "Validasi lupa kata sandi gagal.",
        formatZodIssues(parsed.error),
      );
    }

    const result = await this.authService.forgotPassword(parsed.data);
    if (result.isFailure) {
      return this.fail(result.getError());
    }

    return this.ok(result.getValue());
  }

  public async resetPassword(request: NextRequest): Promise<NextResponse> {
    const blocked = this.guardMutation(request, "resetPassword");
    if (blocked) {
      return blocked;
    }
    const rawBody = await parseJsonBody(request);
    if (rawBody === null) {
      return this.badRequest("Body JSON tidak valid.");
    }

    const parsed = resetPasswordSchema.safeParse(rawBody);
    if (!parsed.success) {
      return this.unprocessableEntity(
        "Validasi reset kata sandi gagal.",
        formatZodIssues(parsed.error),
      );
    }

    const result = await this.authService.resetPassword(parsed.data);
    if (result.isFailure) {
      return this.fail(result.getError());
    }

    return this.ok(result.getValue());
  }

  public async changePassword(request: NextRequest): Promise<NextResponse> {
    const blocked = this.guardMutation(request, "changePassword");
    if (blocked) {
      return blocked;
    }
    const sessionToken =
      request.cookies.get(env.SSO_AUTH_COOKIE_NAME)?.value ??
      request.cookies.get(env.AUTH_COOKIE_NAME)?.value;
    if (!sessionToken) {
      return this.unauthorized("Sesi login tidak ditemukan.");
    }

    const rawBody = await parseJsonBody(request);
    if (rawBody === null) {
      return this.badRequest("Body JSON tidak valid.");
    }

    const parsed = changePasswordSchema.safeParse(rawBody);
    if (!parsed.success) {
      return this.unprocessableEntity(
        "Validasi ubah kata sandi gagal.",
        formatZodIssues(parsed.error),
      );
    }

    const result = await this.authService.changePassword({
      ...parsed.data,
      sessionToken,
    });
    if (result.isFailure) {
      return this.fail(result.getError());
    }

    return this.ok(result.getValue());
  }

  public async me(request: NextRequest): Promise<NextResponse> {
    const sessionToken =
      request.cookies.get(env.SSO_AUTH_COOKIE_NAME)?.value ??
      request.cookies.get(env.AUTH_COOKIE_NAME)?.value;
    if (!sessionToken) {
      return this.unauthorized("Sesi login tidak ditemukan.");
    }

    const result = await this.authService.me(sessionToken);
    if (result.isFailure) {
      return this.fail(result.getError());
    }

    return this.ok({ user: result.getValue() });
  }

  public async logout(request: NextRequest): Promise<NextResponse> {
    const blocked = this.guardMutation(request);
    if (blocked) {
      return blocked;
    }
    const accessToken =
      request.cookies.get(env.SSO_AUTH_COOKIE_NAME)?.value ??
      request.cookies.get(env.AUTH_COOKIE_NAME)?.value;
    const refreshToken = request.cookies.get(
      env.SSO_REFRESH_COOKIE_NAME,
    )?.value;

    const result = await this.authService.logout({ accessToken, refreshToken });
    const response = this.ok(
      result.isSuccess
        ? result.getValue()
        : { message: "Sesi lokal telah dihapus." },
    );
    clearSsoCookies(response, undefined, resolveRequestHost(request.headers));
    return response;
  }

  public async devLogin(request: NextRequest): Promise<NextResponse> {
    if (
      process.env.NODE_ENV === "production" ||
      env.NODE_ENV !== "development"
    ) {
      return this.forbidden(
        "Endpoint dev-login dinonaktifkan pada lingkungan produksi.",
      );
    }

    const blocked = this.guardMutation(request);
    if (blocked) {
      return blocked;
    }

    const rawBody = await parseJsonBody(request);
    const role =
      typeof rawBody === "object" &&
      rawBody !== null &&
      "role" in rawBody &&
      typeof (rawBody as { role?: unknown }).role === "string"
        ? (rawBody as { role: string }).role
        : "";

    if (role !== "ADMIN_LTMNU" && role !== "SUPER_ADMIN") {
      return this.unprocessableEntity(
        "Role dev-login harus ADMIN_LTMNU atau SUPER_ADMIN.",
      );
    }

    const result = await this.authService.devLogin(role);
    if (result.isFailure) {
      return this.fail(result.getError());
    }

    const session = result.getValue();
    const response = this.ok({
      authenticated: true,
      ...(session.user ? { user: session.user } : {}),
    });
    attachSsoCookies(
      response,
      session,
      undefined,
      resolveRequestHost(request.headers),
    );
    return response;
  }
}
