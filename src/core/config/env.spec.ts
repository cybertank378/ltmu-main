import { describe, expect, it } from "vitest";
import { parseEnv } from "@/core/config/env";

describe("parseEnv (single source of truth)", () => {
  it("should allow development defaults when NODE_ENV=development", () => {
    // Arrange
    const rawEnv = { NODE_ENV: "development" };

    // Act
    const parsed = parseEnv(rawEnv);

    // Assert
    expect(parsed.NODE_ENV).toBe("development");
    expect(parsed.APP_URL).toBe("https://www.ltmnukotatangerang.com");
    expect(parsed.STORAGE_ROOT).toBe("storage/uploads");
    expect(parsed.AUTH_COOKIE_NAME).toBe("takmir_session");
    expect(parsed.SSO_AUTH_COOKIE_NAME).toBe("takmir_session");
    expect(parsed.JWT_SECRET.length).toBeGreaterThanOrEqual(32);
  });

  it("should fail-fast in production when DATABASE_URL or JWT_SECRET is missing", () => {
    // Arrange
    const missingDbEnv = {
      NODE_ENV: "production",
      JWT_SECRET: "a-very-strong-production-secret-key-32-chars",
    };
    const missingSecretEnv = {
      NODE_ENV: "production",
      DATABASE_URL: "postgresql://prod:secret@db:5432/ltmnu",
    };

    // Act & Assert
    expect(() => parseEnv(missingDbEnv)).toThrow(/DATABASE_URL/i);
    expect(() => parseEnv(missingSecretEnv)).toThrow(/JWT_SECRET/i);
  });

  it("should succeed in production when valid DATABASE_URL and SESSION_SECRET are provided", () => {
    // Arrange
    const prodEnv = {
      NODE_ENV: "production",
      DATABASE_URL:
        "postgresql://prod:secret@saas-pgbouncer:5432/ltmnu?pgbouncer=true",
      DIRECT_URL: "postgresql://prod:secret@saas-postgres:5432/ltmnu",
      SESSION_SECRET: "production-session-secret-minimum-32-characters-ok",
      STORAGE_DRIVER: "r2",
    };

    // Act
    const parsed = parseEnv(prodEnv);

    // Assert
    expect(parsed.NODE_ENV).toBe("production");
    expect(parsed.DIRECT_URL).toBe(prodEnv.DIRECT_URL);
    expect(parsed.JWT_SECRET).toBe(prodEnv.SESSION_SECRET);
    expect(parsed.SESSION_SECRET).toBe(prodEnv.SESSION_SECRET);
    expect(parsed.STORAGE_DRIVER).toBe("r2");
  });
});
