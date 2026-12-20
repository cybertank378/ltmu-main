import { Result, type ResultError } from "@/core/base/Result";
import type {
  AuthMessageDTO,
  AuthSessionDTO,
  AuthUserDTO,
  ChangePasswordRequestDTO,
  ForgotPasswordRequestDTO,
  LoginRequestDTO,
  LogoutRequestDTO,
  RefreshTokenRequestDTO,
  RegisterRequestDTO,
  ResetPasswordRequestDTO,
  VerifyEmailRequestDTO,
} from "@/modules/auth/domain/dto/AuthDTO";
import type {
  AuthUpstreamClient,
  UpstreamResponse,
} from "@/modules/auth/domain/interfaces/AuthUpstreamClient";

const TAKMIR_SESSION_COOKIE = "takmir_session";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readString(
  record: Record<string, unknown>,
  keys: readonly string[],
): string | undefined {
  for (const key of keys) {
    const val = record[key];
    if (typeof val === "string" && val.trim().length > 0) {
      return val;
    }
  }
  return undefined;
}

function readNumber(
  record: Record<string, unknown>,
  keys: readonly string[],
): number | undefined {
  for (const key of keys) {
    const val = record[key];
    if (typeof val === "number" && Number.isFinite(val)) {
      return val;
    }
  }
  return undefined;
}

function readBoolean(
  record: Record<string, unknown>,
  keys: readonly string[],
): boolean | undefined {
  for (const key of keys) {
    const val = record[key];
    if (typeof val === "boolean") {
      return val;
    }
  }
  return undefined;
}

function unwrapDataPayload(body: unknown): Record<string, unknown> | null {
  if (!isRecord(body)) {
    return null;
  }
  if (isRecord(body.data)) {
    return body.data;
  }
  return body;
}

function extractCookieValue(
  setCookies: readonly string[] | undefined,
  cookieName: string,
): string | undefined {
  if (!setCookies || setCookies.length === 0) {
    return undefined;
  }
  const prefix = `${cookieName}=`;
  for (const header of setCookies) {
    const firstPart = header.split(";")[0]?.trim();
    if (firstPart?.startsWith(prefix)) {
      const value = firstPart.slice(prefix.length).trim();
      if (value.length > 0) {
        return value;
      }
    }
  }
  return undefined;
}

function extractUser(raw: Record<string, unknown>): AuthUserDTO | undefined {
  const userSource = isRecord(raw.user)
    ? raw.user
    : typeof raw.email === "string"
      ? raw
      : undefined;
  if (!userSource) {
    return undefined;
  }

  const idValue = userSource.id ?? userSource.userId;
  const id =
    typeof idValue === "string" || typeof idValue === "number"
      ? String(idValue)
      : undefined;
  const email = readString(userSource, ["email"]);

  if (!id || !email) {
    return undefined;
  }

  const masjidRaw =
    userSource.mosqueId ?? userSource.masjid_id ?? userSource.masjidId;
  const masjidId =
    typeof masjidRaw === "string" || typeof masjidRaw === "number"
      ? String(masjidRaw)
      : undefined;

  return {
    id,
    name:
      readString(userSource, ["name", "full_name", "fullName", "username"]) ??
      email,
    email,
    role: readString(userSource, ["role"]) ?? "Public",
    ...(masjidId ? { masjidId } : {}),
    ...(readBoolean(userSource, ["is_premium", "isPremium"]) !== undefined
      ? { isPremium: readBoolean(userSource, ["is_premium", "isPremium"]) }
      : {}),
    ...(readString(userSource, ["subdomain_slug", "subdomainSlug"])
      ? {
          subdomainSlug: readString(userSource, [
            "subdomain_slug",
            "subdomainSlug",
          ]),
        }
      : {}),
  };
}

function extractSession(response: UpstreamResponse): AuthSessionDTO | null {
  const payload = unwrapDataPayload(response.body) ?? {};
  const cookieToken = extractCookieValue(
    response.setCookies,
    TAKMIR_SESSION_COOKIE,
  );
  const bodyToken = readString(payload, [
    "access_token",
    "accessToken",
    "token",
  ]);
  const accessToken = cookieToken ?? bodyToken;

  if (!accessToken) {
    return null;
  }

  const refreshToken = readString(payload, ["refresh_token", "refreshToken"]);
  const expiresIn = readNumber(payload, ["expires_in", "expiresIn"]);
  const user = extractUser(payload);

  return {
    accessToken,
    ...(refreshToken ? { refreshToken } : {}),
    ...(expiresIn !== undefined ? { expiresIn } : {}),
    ...(user ? { user } : {}),
  };
}

function extractValidationDetails(
  body: unknown,
): Record<string, unknown> | undefined {
  if (!isRecord(body)) {
    return undefined;
  }
  if (isRecord(body.errors)) {
    return body.errors;
  }
  if (isRecord(body.details)) {
    return body.details;
  }
  return undefined;
}

function mapUpstreamError(response: UpstreamResponse): ResultError {
  const record = isRecord(response.body) ? response.body : {};
  const upstreamMessage = readString(record, ["message", "error"]);
  const details = extractValidationDetails(response.body);

  if (response.status === 401) {
    return {
      code: "UNAUTHORIZED",
      statusCode: 401,
      message: upstreamMessage ?? "Username/email atau kata sandi tidak valid.",
    };
  }

  if (response.status === 422 || response.status === 400) {
    return {
      code: "VALIDATION_ERROR",
      statusCode: response.status,
      message: upstreamMessage ?? "Data yang dikirimkan tidak valid.",
      ...(details ? { details } : {}),
    };
  }

  if (response.status === 403) {
    return {
      code: "FORBIDDEN",
      statusCode: 403,
      message: upstreamMessage ?? "Akses ditolak oleh layanan autentikasi.",
    };
  }

  if (response.status === 429) {
    return {
      code: "TOO_MANY_REQUESTS",
      statusCode: 429,
      message:
        upstreamMessage ?? "Terlalu banyak percobaan. Silakan coba lagi nanti.",
    };
  }

  if (response.status >= 400 && response.status < 500) {
    return {
      code: "UPSTREAM_CLIENT_ERROR",
      statusCode: response.status,
      message:
        upstreamMessage ?? "Permintaan autentikasi tidak dapat diproses.",
      ...(details ? { details } : {}),
    };
  }

  return {
    code: "UPSTREAM_UNAVAILABLE",
    statusCode: 502,
    message: "Layanan autentikasi Takmir Digital sedang tidak tersedia.",
  };
}

export class AuthProxyService {
  private readonly upstreamClient: AuthUpstreamClient;

  public constructor(upstreamClient: AuthUpstreamClient) {
    this.upstreamClient = upstreamClient;
  }

  public async login(
    input: LoginRequestDTO,
  ): Promise<Result<AuthSessionDTO, ResultError>> {
    try {
      const response = await this.upstreamClient.post("/auth/login", {
        identifier: input.identifier,
        password: input.password,
      });

      if (!response.ok) {
        return Result.fail(mapUpstreamError(response));
      }

      const session = extractSession(response);
      if (!session) {
        return Result.fail({
          code: "INVALID_UPSTREAM_RESPONSE",
          statusCode: 502,
          message: "Respons sesi dari layanan Takmir Digital tidak valid.",
        });
      }

      return Result.ok(session);
    } catch {
      return Result.fail({
        code: "UPSTREAM_UNAVAILABLE",
        statusCode: 502,
        message: "Gagal terhubung ke layanan autentikasi Takmir Digital.",
      });
    }
  }

  public async register(
    input: RegisterRequestDTO,
  ): Promise<
    Result<AuthMessageDTO & { session?: AuthSessionDTO }, ResultError>
  > {
    try {
      const response = await this.upstreamClient.post("/auth/register", {
        managerName: input.managerName,
        email: input.email,
        phone: input.phone,
        username: input.username,
        password: input.password,
        worshipPlaceType: input.worshipPlaceType,
        mosqueName: input.mosqueName,
        districtCode: input.districtCode,
        subDistrictCode: input.subDistrictCode,
        fullAddress: input.fullAddress,
      });

      if (!response.ok) {
        return Result.fail(mapUpstreamError(response));
      }

      const record = isRecord(response.body) ? response.body : {};
      const message =
        readString(record, ["message"]) ??
        "Registrasi berhasil. Silakan periksa email Anda untuk kode OTP verifikasi.";
      const session = extractSession(response);

      return Result.ok({
        message,
        ...(session ? { session } : {}),
      });
    } catch {
      return Result.fail({
        code: "UPSTREAM_UNAVAILABLE",
        statusCode: 502,
        message: "Gagal terhubung ke layanan autentikasi Takmir Digital.",
      });
    }
  }

  public async refreshToken(
    input: RefreshTokenRequestDTO,
  ): Promise<Result<AuthSessionDTO, ResultError>> {
    try {
      const response = await this.upstreamClient.post("/auth/refresh-token", {
        refresh_token: input.refreshToken,
      });

      if (!response.ok) {
        return Result.fail(mapUpstreamError(response));
      }

      const session = extractSession(response);
      if (!session) {
        return Result.fail({
          code: "INVALID_UPSTREAM_RESPONSE",
          statusCode: 502,
          message:
            "Respons pembaruan token dari layanan autentikasi tidak valid.",
        });
      }

      return Result.ok(session);
    } catch {
      return Result.fail({
        code: "UPSTREAM_UNAVAILABLE",
        statusCode: 502,
        message:
          "Gagal memperbarui sesi ke layanan autentikasi Takmir Digital.",
      });
    }
  }

  public async verifyEmail(
    input: VerifyEmailRequestDTO,
  ): Promise<Result<AuthMessageDTO, ResultError>> {
    try {
      const response = await this.upstreamClient.post("/auth/verify-email", {
        email: input.email,
        otp: input.otp,
      });

      if (!response.ok) {
        return Result.fail(mapUpstreamError(response));
      }

      const record = isRecord(response.body) ? response.body : {};
      return Result.ok({
        message:
          readString(record, ["message"]) ?? "Email berhasil diverifikasi.",
      });
    } catch {
      return Result.fail({
        code: "UPSTREAM_UNAVAILABLE",
        statusCode: 502,
        message: "Gagal memverifikasi email ke layanan autentikasi.",
      });
    }
  }

  public async forgotPassword(
    input: ForgotPasswordRequestDTO,
  ): Promise<Result<AuthMessageDTO, ResultError>> {
    try {
      const response = await this.upstreamClient.post("/auth/forgot-password", {
        email: input.email,
      });

      if (!response.ok) {
        return Result.fail(mapUpstreamError(response));
      }

      const record = isRecord(response.body) ? response.body : {};
      return Result.ok({
        message:
          readString(record, ["message"]) ??
          "Kode OTP pengaturan ulang kata sandi telah dikirim ke email Anda.",
      });
    } catch {
      return Result.fail({
        code: "UPSTREAM_UNAVAILABLE",
        statusCode: 502,
        message: "Gagal mengirim permintaan lupa kata sandi.",
      });
    }
  }

  public async resetPassword(
    input: ResetPasswordRequestDTO,
  ): Promise<Result<AuthMessageDTO, ResultError>> {
    try {
      const response = await this.upstreamClient.post("/auth/reset-password", {
        email: input.email,
        otp: input.otp,
        newPassword: input.newPassword,
        confirmPassword: input.confirmPassword,
      });

      if (!response.ok) {
        return Result.fail(mapUpstreamError(response));
      }

      const record = isRecord(response.body) ? response.body : {};
      return Result.ok({
        message:
          readString(record, ["message"]) ?? "Kata sandi berhasil diperbarui.",
      });
    } catch {
      return Result.fail({
        code: "UPSTREAM_UNAVAILABLE",
        statusCode: 502,
        message: "Gagal memperbarui kata sandi.",
      });
    }
  }

  public async changePassword(
    input: ChangePasswordRequestDTO,
  ): Promise<Result<AuthMessageDTO, ResultError>> {
    try {
      const response = await this.upstreamClient.post(
        "/auth/change-password",
        {
          currentPassword: input.currentPassword,
          newPassword: input.newPassword,
          confirmPassword: input.confirmPassword,
        },
        {
          Cookie: `${TAKMIR_SESSION_COOKIE}=${input.sessionToken}`,
        },
      );

      if (!response.ok) {
        return Result.fail(mapUpstreamError(response));
      }

      const record = isRecord(response.body) ? response.body : {};
      return Result.ok({
        message:
          readString(record, ["message"]) ?? "Kata sandi berhasil diubah.",
      });
    } catch {
      return Result.fail({
        code: "UPSTREAM_UNAVAILABLE",
        statusCode: 502,
        message: "Gagal mengubah kata sandi ke layanan Takmir Digital.",
      });
    }
  }

  public async me(
    sessionToken: string,
  ): Promise<Result<AuthUserDTO, ResultError>> {
    if (!this.upstreamClient.get) {
      return Result.fail({
        code: "UPSTREAM_UNAVAILABLE",
        statusCode: 502,
        message: "Adapter GET tidak tersedia.",
      });
    }

    try {
      const response = await this.upstreamClient.get("/auth/me", {
        Cookie: `${TAKMIR_SESSION_COOKIE}=${sessionToken}`,
      });

      if (!response.ok) {
        return Result.fail(mapUpstreamError(response));
      }

      const payload = unwrapDataPayload(response.body);
      const user = payload ? extractUser(payload) : undefined;
      if (!user) {
        return Result.fail({
          code: "UNAUTHORIZED",
          statusCode: 401,
          message: "Sesi pengguna tidak valid.",
        });
      }

      return Result.ok(user);
    } catch {
      return Result.fail({
        code: "UPSTREAM_UNAVAILABLE",
        statusCode: 502,
        message: "Gagal memeriksa sesi pengguna ke Takmir Digital.",
      });
    }
  }

  public async logout(
    input: LogoutRequestDTO,
  ): Promise<Result<AuthMessageDTO, ResultError>> {
    try {
      if (input.accessToken || input.refreshToken) {
        const headers: Record<string, string> = {};
        if (input.accessToken) {
          headers.Cookie = `${TAKMIR_SESSION_COOKIE}=${input.accessToken}`;
          headers.Authorization = `Bearer ${input.accessToken}`;
        }

        await this.upstreamClient.post(
          "/auth/logout",
          {
            ...(input.refreshToken
              ? { refresh_token: input.refreshToken }
              : {}),
          },
          Object.keys(headers).length > 0 ? headers : undefined,
        );
      }
      return Result.ok({ message: "Berhasil keluar dari sesi SSO." });
    } catch {
      return Result.ok({ message: "Sesi lokal telah dihapus." });
    }
  }

  public async devLogin(
    role: "PENGURUS_MASJID" | "ADMIN_LTMNU" | "SUPER_ADMIN",
  ): Promise<Result<AuthSessionDTO, ResultError>> {
    try {
      const response = await this.upstreamClient.post("/auth/dev-login", {
        role,
      });

      if (!response.ok) {
        return Result.fail(mapUpstreamError(response));
      }

      const session = extractSession(response);
      if (!session) {
        return Result.fail({
          code: "INVALID_UPSTREAM_SESSION",
          statusCode: 502,
          message:
            "Respons dev-login dari Takmir Digital tidak memuat cookie sesi yang valid.",
        });
      }

      return Result.ok(session);
    } catch {
      return Result.fail({
        code: "UPSTREAM_UNAVAILABLE",
        statusCode: 502,
        message: "Gagal menghubungi layanan dev-login Takmir Digital.",
      });
    }
  }
}
