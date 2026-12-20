import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  DATABASE_URL: z
    .string()
    .min(1, "DATABASE_URL wajib diisi")
    .default(
      "postgresql://postgres:postgres@localhost:5432/db_ltmnu_portal?schema=public",
    ),
  JWT_SECRET: z
    .string()
    .min(32, "JWT_SECRET minimal 32 karakter")
    .default("ltmnu-kota-tangerang-dev-jwt-secret-key-min-32-chars"),
  APP_URL: z.string().url().default("https://ltmnukotatangerang.com"),
  TAKMIR_API_BASE_URL: z.string().url().default("http://localhost:3006/api"),
  AUTH_COOKIE_NAME: z.string().min(1).default("takmir_session"),
  STORAGE_DRIVER: z.enum(["r2", "s3", "local"]).default("local"),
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
  SMTP_HOST: z.string().min(1).optional(),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_USER: z.string().min(1).optional(),
  SMTP_PASS: z.string().min(1).optional(),
  SMTP_FROM: z.string().min(1).default("noreply@ltmnukotatangerang.com"),
  ADMIN_NOTIFY_EMAIL: z
    .string()
    .email()
    .default("sekretariat@ltmnukotatangerang.com"),
});

export type AppEnv = z.infer<typeof envSchema>;

function emptyToUndefined(value: string | undefined): string | undefined {
  if (!value || value.trim().length === 0) {
    return undefined;
  }
  return value.trim();
}

function parseEnv(): AppEnv {
  const resolvedJwtSecret =
    process.env.JWT_SECRET ??
    process.env.SESSION_SECRET ??
    (process.env.NODE_ENV === "production"
      ? undefined
      : "ltmnu-kota-tangerang-dev-jwt-secret-key-min-32-chars");

  const resolvedAppUrl =
    process.env.APP_URL ??
    process.env.NEXT_PUBLIC_PORTAL_URL ??
    "https://ltmnukotatangerang.com";

  return envSchema.parse({
    NODE_ENV: process.env.NODE_ENV,
    DATABASE_URL: process.env.DATABASE_URL,
    JWT_SECRET: resolvedJwtSecret,
    APP_URL: resolvedAppUrl,
    TAKMIR_API_BASE_URL:
      process.env.TAKMIR_API_BASE_URL ?? "http://localhost:3006/api",
    AUTH_COOKIE_NAME: process.env.SSO_AUTH_COOKIE_NAME ?? "takmir_session",
    STORAGE_DRIVER: emptyToUndefined(process.env.STORAGE_DRIVER) ?? "local",
    R2_ACCOUNT_ID: emptyToUndefined(process.env.R2_ACCOUNT_ID),
    R2_ENDPOINT: emptyToUndefined(process.env.R2_ENDPOINT),
    R2_ACCESS_KEY_ID: emptyToUndefined(process.env.R2_ACCESS_KEY_ID),
    R2_SECRET_ACCESS_KEY: emptyToUndefined(process.env.R2_SECRET_ACCESS_KEY),
    R2_BUCKET_NAME: emptyToUndefined(process.env.R2_BUCKET_NAME),
    R2_PREFIX: emptyToUndefined(process.env.R2_PREFIX) ?? "ltmnu-portal",
    R2_PUBLIC_URL: emptyToUndefined(process.env.R2_PUBLIC_URL),
    S3_ENDPOINT: emptyToUndefined(process.env.S3_ENDPOINT),
    S3_REGION: emptyToUndefined(process.env.S3_REGION) ?? "auto",
    S3_BUCKET: emptyToUndefined(process.env.S3_BUCKET),
    S3_ACCESS_KEY_ID: emptyToUndefined(process.env.S3_ACCESS_KEY_ID),
    S3_SECRET_ACCESS_KEY: emptyToUndefined(process.env.S3_SECRET_ACCESS_KEY),
    S3_PUBLIC_URL:
      emptyToUndefined(process.env.S3_PUBLIC_URL) ??
      emptyToUndefined(process.env.S3_PUBLIC_BASE_URL),
    SMTP_HOST: emptyToUndefined(process.env.SMTP_HOST),
    SMTP_PORT: emptyToUndefined(process.env.SMTP_PORT) ?? 587,
    SMTP_USER: emptyToUndefined(process.env.SMTP_USER),
    SMTP_PASS: emptyToUndefined(process.env.SMTP_PASS),
    SMTP_FROM:
      emptyToUndefined(process.env.SMTP_FROM) ??
      "noreply@ltmnukotatangerang.com",
    ADMIN_NOTIFY_EMAIL:
      emptyToUndefined(process.env.ADMIN_NOTIFY_EMAIL) ??
      "sekretariat@ltmnukotatangerang.com",
  });
}

export const env: AppEnv = parseEnv();
