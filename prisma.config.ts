import path from "node:path";
import { defineConfig } from "prisma/config";

try {
  process.loadEnvFile();
} catch {
  // Ignore when .env file does not exist (e.g., CI/CD with injected env vars)
}

// Gunakan DIRECT_URL untuk Prisma Migrate (langsung ke saas-postgres, melewati PgBouncer)
const databaseUrl =
  process.env.DIRECT_URL ??
  process.env.DATABASE_URL ??
  "postgresql://postgres:postgres@localhost:5432/db_ltmnu_portal?schema=public";

export default defineConfig({
  schema: path.join("prisma", "schema.prisma"),
  migrations: {
    path: path.join("prisma", "migrations"),
  },
  datasource: {
    url: databaseUrl,
  },
});
