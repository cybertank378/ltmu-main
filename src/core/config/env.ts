import { z } from "zod";

const DEV_DEFAULT_DATABASE_URL =
  "postgresql://postgres:postgres@localhost:5432/db_ltmnu_portal?schema=public";
const DEV_DEFAULT_JWT_SECRET =
  "ltmnu-kota-tangerang-dev-jwt-secret-key-min-32-chars";

const booleanStringSchema = z
  .union([z.boolean(), z.string()])
  .transform((value) => {
    if (typeof value === "boolean") {
      return value;
    }
    return value.toLowerCase() === "true" || value === "1";
  });

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  DATABASE_URL: z
    .string()
    .min(1, "DATABASE_URL wajib diisi")
    .default(DEV_DEFAULT_DATABASE_URL),
  DIRECT_URL: z.string().min(1).optional(),
  JWT_SECRET: z
    .string()
    .min(32, "JWT_SECRET minimal 32 karakter")
    .default(DEV_DEFAULT_JWT_SECRET),
  SESSION_SECRET: z.string().optional(),
  APP_URL: z.string().url().default("https://www.ltmnukotatangerang.com"),
  NEXT_PUBLIC_PORTAL_URL: z
    .string()
    .url()
    .default("https://www.ltmnukotatangerang.com"),
  TAKMIR_API_BASE_URL: z.string().url().default("http://localhost:3006/api"),
  AUTH_COOKIE_NAME: z.string().min(1).default("takmir_session"),
  SSO_COOKIE_DOMAIN: z.string().min(1).default(".ltmnukotatangerang.com"),
  SSO_COOKIE_SECURE: booleanStringSchema.default(true),
  SSO_AUTH_COOKIE_NAME: z.string().min(1).default("takmir_session"),
  SSO_REFRESH_COOKIE_NAME: z.string().min(1).default("refresh_token"),
  SSO_ACCESS_TOKEN_MAX_AGE_SECONDS: z.coerce
    .number()
    .int()
    .positive()
    .default(86400),
  SSO_REFRESH_TOKEN_MAX_AGE_SECONDS: z.coerce
    .number()
    .int()
    .positive()
    .default(2592000),
  STORAGE_DRIVER: z.enum(["r2", "s3", "local"]).default("local"),
  STORAGE_ROOT: z.string().min(1).default("storage/uploads"),
  PRIVATE_STORAGE_ROOT: z.string().min(1).default("./storage/private"),
  LOCAL_MEDIA_ROOT: z.string().min(1).default("./public/uploads/media"),
  R2_ACCOUNT_ID: z.string().min(1).optional(),
  R2_ENDPOINT: z.string().min(1).optional(),
  R2_ACCESS_KEY_ID: z.string().min(1).optional(),
  R2_SECRET_ACCESS_KEY: z.string().min(1).optional(),
  R2_BUCKET_NAME: z.string().min(1).optional(),
  R2_PREFIX: z.string().min(1).default("ltmnu-portal"),
  R2_PUBLIC_URL: z.string().url().optional(),
  S3_ENDPOINT: z.string().url().optional(),
  S3_REGION: z.string().min(1).default("auto"),
  S3_BUCKET: z.string().min(1).optional(),
  S3_ACCESS_KEY_ID: z.string().min(1).optional(),
  S3_SECRET_ACCESS_KEY: z.string().min(1).optional(),
  S3_PUBLIC_URL: z.string().url().optional(),
  S3_PUBLIC_BASE_URL: z.string().url().optional(),
  SMTP_HOST: z.string().min(1).optional(),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_USER: z.string().min(1).optional(),
  SMTP_PASS: z.string().min(1).optional(),
  SMTP_FROM: z.string().min(1).default("noreply@ltmnukotatangerang.com"),
  ADMIN_NOTIFY_EMAIL: z
    .string()
    .email()
    .default("sekretariat@ltmnukotatangerang.com"),
  PAYMENT_WEBHOOK_SECRET: z.string().optional(),
  QRIS_WEBHOOK_SECRET: z.string().optional(),
  REDIS_URL: z.string().url().optional(),
  WA_SELF_HOSTED_BASE_URL: z.string().url().optional(),
  WA_SELF_HOSTED_SESSION: z.string().min(1).default("default"),
  WA_SELF_HOSTED_API_KEY: z.string().min(1).optional(),
  WA_SEKRETARIAT_NUMBER: z.string().min(1).optional(),
  WA_WEBHOOK_SECRET: z.string().min(1).optional(),
});

export type AppEnv = z.infer<typeof envSchema>;

function emptyToUndefined(value: string | undefined): string | undefined {
  if (!value) {
    return undefined;
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return undefined;
  }
  return trimmed;
}

function cleanEnvValue(value: string | undefined): string | undefined {
  const trimmed = emptyToUndefined(value);
  if (!trimmed) {
    return undefined;
  }
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    const unwrapped = trimmed.slice(1, -1).trim();
    return unwrapped.length > 0 ? unwrapped : undefined;
  }
  return trimmed;
}

export function parseEnv(
  rawEnv: Record<string, string | undefined> = process.env,
): AppEnv {
  const nodeEnv = rawEnv.NODE_ENV ?? "development";
  const isProduction = nodeEnv === "production";
  const isBuildPhase = rawEnv.NEXT_PHASE === "phase-production-build";

  const rawDatabaseUrl = emptyToUndefined(rawEnv.DATABASE_URL);
  const rawJwtSecret =
    emptyToUndefined(rawEnv.JWT_SECRET) ??
    emptyToUndefined(rawEnv.SESSION_SECRET);

  if (isProduction && !isBuildPhase) {
    if (!rawDatabaseUrl || rawDatabaseUrl === DEV_DEFAULT_DATABASE_URL) {
      throw new Error(
        "DATABASE_URL produksi wajib dikonfigurasi dan tidak boleh menggunakan nilai default development.",
      );
    }
    if (!rawJwtSecret || rawJwtSecret === DEV_DEFAULT_JWT_SECRET) {
      throw new Error(
        "JWT_SECRET / SESSION_SECRET produksi wajib dikonfigurasi minimal 32 karakter dan tidak boleh menggunakan nilai default development.",
      );
    }
  }

  const resolvedJwtSecret = rawJwtSecret ?? DEV_DEFAULT_JWT_SECRET;
  const resolvedAppUrl =
    emptyToUndefined(rawEnv.APP_URL) ??
    emptyToUndefined(rawEnv.NEXT_PUBLIC_PORTAL_URL) ??
    "https://www.ltmnukotatangerang.com";
  const resolvedCookieName =
    emptyToUndefined(rawEnv.SSO_AUTH_COOKIE_NAME) ??
    emptyToUndefined(rawEnv.AUTH_COOKIE_NAME) ??
    "takmir_session";
  const resolvedS3PublicUrl =
    emptyToUndefined(rawEnv.S3_PUBLIC_URL) ??
    emptyToUndefined(rawEnv.S3_PUBLIC_BASE_URL);

  return envSchema.parse({
    NODE_ENV: nodeEnv,
    DATABASE_URL: rawDatabaseUrl ?? DEV_DEFAULT_DATABASE_URL,
    DIRECT_URL: emptyToUndefined(rawEnv.DIRECT_URL),
    JWT_SECRET: resolvedJwtSecret,
    SESSION_SECRET:
      emptyToUndefined(rawEnv.SESSION_SECRET) ?? resolvedJwtSecret,
    APP_URL: resolvedAppUrl,
    NEXT_PUBLIC_PORTAL_URL:
      emptyToUndefined(rawEnv.NEXT_PUBLIC_PORTAL_URL) ?? resolvedAppUrl,
    TAKMIR_API_BASE_URL:
      emptyToUndefined(rawEnv.TAKMIR_API_BASE_URL) ??
      "http://localhost:3006/api",
    AUTH_COOKIE_NAME: resolvedCookieName,
    SSO_COOKIE_DOMAIN:
      emptyToUndefined(rawEnv.SSO_COOKIE_DOMAIN) ?? ".ltmnukotatangerang.com",
    SSO_COOKIE_SECURE: rawEnv.SSO_COOKIE_SECURE ?? true,
    SSO_AUTH_COOKIE_NAME: resolvedCookieName,
    SSO_REFRESH_COOKIE_NAME:
      emptyToUndefined(rawEnv.SSO_REFRESH_COOKIE_NAME) ?? "refresh_token",
    SSO_ACCESS_TOKEN_MAX_AGE_SECONDS:
      emptyToUndefined(rawEnv.SSO_ACCESS_TOKEN_MAX_AGE_SECONDS) ?? 86400,
    SSO_REFRESH_TOKEN_MAX_AGE_SECONDS:
      emptyToUndefined(rawEnv.SSO_REFRESH_TOKEN_MAX_AGE_SECONDS) ?? 2592000,
    STORAGE_DRIVER: emptyToUndefined(rawEnv.STORAGE_DRIVER) ?? "local",
    STORAGE_ROOT: emptyToUndefined(rawEnv.STORAGE_ROOT) ?? "storage/uploads",
    PRIVATE_STORAGE_ROOT:
      emptyToUndefined(rawEnv.PRIVATE_STORAGE_ROOT) ?? "./storage/private",
    LOCAL_MEDIA_ROOT:
      emptyToUndefined(rawEnv.LOCAL_MEDIA_ROOT) ?? "./public/uploads/media",
    R2_ACCOUNT_ID: emptyToUndefined(rawEnv.R2_ACCOUNT_ID),
    R2_ENDPOINT: emptyToUndefined(rawEnv.R2_ENDPOINT),
    R2_ACCESS_KEY_ID: emptyToUndefined(rawEnv.R2_ACCESS_KEY_ID),
    R2_SECRET_ACCESS_KEY: emptyToUndefined(rawEnv.R2_SECRET_ACCESS_KEY),
    R2_BUCKET_NAME: emptyToUndefined(rawEnv.R2_BUCKET_NAME),
    R2_PREFIX: emptyToUndefined(rawEnv.R2_PREFIX) ?? "ltmnu-portal",
    R2_PUBLIC_URL: emptyToUndefined(rawEnv.R2_PUBLIC_URL),
    S3_ENDPOINT: emptyToUndefined(rawEnv.S3_ENDPOINT),
    S3_REGION: emptyToUndefined(rawEnv.S3_REGION) ?? "auto",
    S3_BUCKET: emptyToUndefined(rawEnv.S3_BUCKET),
    S3_ACCESS_KEY_ID: emptyToUndefined(rawEnv.S3_ACCESS_KEY_ID),
    S3_SECRET_ACCESS_KEY: emptyToUndefined(rawEnv.S3_SECRET_ACCESS_KEY),
    S3_PUBLIC_URL: resolvedS3PublicUrl,
    S3_PUBLIC_BASE_URL: resolvedS3PublicUrl,
    SMTP_HOST: emptyToUndefined(rawEnv.SMTP_HOST),
    SMTP_PORT: emptyToUndefined(rawEnv.SMTP_PORT) ?? 587,
    SMTP_USER: emptyToUndefined(rawEnv.SMTP_USER),
    SMTP_PASS: emptyToUndefined(rawEnv.SMTP_PASS),
    SMTP_FROM:
      emptyToUndefined(rawEnv.SMTP_FROM) ?? "noreply@ltmnukotatangerang.com",
    ADMIN_NOTIFY_EMAIL:
      emptyToUndefined(rawEnv.ADMIN_NOTIFY_EMAIL) ??
      "sekretariat@ltmnukotatangerang.com",
    PAYMENT_WEBHOOK_SECRET: emptyToUndefined(rawEnv.PAYMENT_WEBHOOK_SECRET),
    QRIS_WEBHOOK_SECRET: emptyToUndefined(rawEnv.QRIS_WEBHOOK_SECRET),
    REDIS_URL: emptyToUndefined(rawEnv.REDIS_URL),
    WA_SELF_HOSTED_BASE_URL: cleanEnvValue(rawEnv.WA_SELF_HOSTED_BASE_URL),
    WA_SELF_HOSTED_SESSION:
      cleanEnvValue(rawEnv.WA_SELF_HOSTED_SESSION) ?? "default",
    WA_SELF_HOSTED_API_KEY: cleanEnvValue(rawEnv.WA_SELF_HOSTED_API_KEY),
    WA_SEKRETARIAT_NUMBER: cleanEnvValue(rawEnv.WA_SEKRETARIAT_NUMBER),
    WA_WEBHOOK_SECRET: cleanEnvValue(rawEnv.WA_WEBHOOK_SECRET),
  });
}

export const env: AppEnv = parseEnv(process.env);
