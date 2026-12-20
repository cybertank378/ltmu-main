import { z } from "zod";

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
    .min(1)
    .default(
      "postgresql://postgres:postgres@localhost:5432/db_ltmnu_portal?schema=public",
    ),
  TAKMIR_API_BASE_URL: z.string().url().default("http://localhost:3006/api"),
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
  NEXT_PUBLIC_PORTAL_URL: z
    .string()
    .url()
    .default("https://ltmnukotatangerang.com"),
  SESSION_SECRET: z.string().optional(),
  PRIVATE_STORAGE_ROOT: z.string().min(1).default("./storage/private"),
  LOCAL_MEDIA_ROOT: z.string().min(1).default("./public/uploads/media"),
  S3_ENDPOINT: z.string().optional(),
  S3_REGION: z.string().default("auto"),
  S3_BUCKET: z.string().optional(),
  S3_ACCESS_KEY_ID: z.string().optional(),
  S3_SECRET_ACCESS_KEY: z.string().optional(),
  S3_PUBLIC_BASE_URL: z.string().optional(),
  PAYMENT_WEBHOOK_SECRET: z.string().optional(),
});

export type AppEnv = z.infer<typeof envSchema>;

export function parseEnv(rawEnv: Record<string, string | undefined>): AppEnv {
  const parsed = envSchema.safeParse(rawEnv);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid environment configuration: ${issues}`);
  }
  return parsed.data;
}

export const env: AppEnv = parseEnv(process.env);
