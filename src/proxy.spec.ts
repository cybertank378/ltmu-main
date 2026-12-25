import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { env } from "@/core/config/env";
import { JoseTokenService } from "@/modules/auth/infrastructure/security/JoseTokenService";
import { proxy } from "@/proxy";

const tokenService = new JoseTokenService(env.JWT_SECRET, "8h");

describe("proxy", () => {
  it("should redirect unauthenticated requests on /dashboard/* cleanly to /login without search params", async () => {
    // Arrange
    const request = new NextRequest(
      "https://ltmnukotatangerang.com/dashboard/overview?tab=stats",
    );

    // Act
    const response = await proxy(request);

    // Assert
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(
      "https://ltmnukotatangerang.com/login",
    );
    expect(response.headers.get("X-Frame-Options")).toBe("DENY");
    expect(response.headers.get("X-Content-Type-Options")).toBe("nosniff");
  });

  it("should allow authenticated requests on /dashboard/* when takmir_session cookie is present", async () => {
    // Arrange
    const request = new NextRequest(
      "https://ltmnukotatangerang.com/dashboard",
      {
        headers: {
          cookie: "takmir_session=valid-sso-jwt",
        },
      },
    );

    // Act
    const response = await proxy(request);

    // Assert
    expect(response.status).toBe(200);
    expect(response.headers.get("location")).toBeNull();
    expect(response.headers.get("X-Frame-Options")).toBe("DENY");
  });

  it("should allow public routes without auth_token cookie and attach security headers", async () => {
    // Arrange
    const request = new NextRequest("https://ltmnukotatangerang.com/");

    // Act
    const response = await proxy(request);

    // Assert
    expect(response.status).toBe(200);
    expect(response.headers.get("Referrer-Policy")).toBe(
      "strict-origin-when-cross-origin",
    );
  });

  it("should allow ADMIN_LTMNU to access /dashboard/keuangan but forbid /dashboard/settings", async () => {
    // Arrange
    const adminToken = await tokenService.sign({
      sub: "admin-1",
      email: "admin@ltmnukotatangerang.com",
      role: "ADMIN_LTMNU",
    });
    const financeRequest = new NextRequest(
      "https://ltmnukotatangerang.com/dashboard/keuangan",
      {
        headers: {
          cookie: `takmir_session=${adminToken}`,
        },
      },
    );
    const settingsRequest = new NextRequest(
      "https://ltmnukotatangerang.com/dashboard/settings",
      {
        headers: {
          cookie: `takmir_session=${adminToken}`,
        },
      },
    );

    // Act
    const financeResponse = await proxy(financeRequest);
    const settingsResponse = await proxy(settingsRequest);

    // Assert
    expect(financeResponse.status).toBe(200);
    expect(settingsResponse.status).toBe(307);
    expect(settingsResponse.headers.get("location")).toBe(
      "https://ltmnukotatangerang.com/dashboard?error=forbidden",
    );
  });

  it("should forbid ADMIN_LTMNU from accessing /dashboard/audit-log", async () => {
    // Arrange
    const adminToken = await tokenService.sign({
      sub: "admin-2",
      email: "admin@ltmnukotatangerang.com",
      role: "ADMIN_LTMNU",
    });
    const auditRequest = new NextRequest(
      "https://ltmnukotatangerang.com/dashboard/audit-log",
      {
        headers: {
          cookie: `takmir_session=${adminToken}`,
        },
      },
    );

    // Act
    const auditResponse = await proxy(auditRequest);

    // Assert
    expect(auditResponse.status).toBe(307);
    expect(auditResponse.headers.get("location")).toBe(
      "https://ltmnukotatangerang.com/dashboard?error=forbidden",
    );
  });

  it("should allow SUPER_ADMIN and delegate non-local SSO token on /dashboard/settings to requireAdminSession", async () => {
    const superAdminToken = await tokenService.sign({
      sub: "super-1",
      email: "super@ltmnukotatangerang.com",
      role: "SUPER_ADMIN",
    });

    const localSuperResponse = await proxy(
      new NextRequest("https://ltmnukotatangerang.com/dashboard/settings", {
        headers: {
          cookie: `takmir_session=${superAdminToken}`,
        },
      }),
    );
    const ssoCookieResponse = await proxy(
      new NextRequest("https://ltmnukotatangerang.com/dashboard/settings", {
        headers: {
          cookie: "takmir_session=upstream-sso-token-signed-by-takmir-digital",
        },
      }),
    );

    expect(localSuperResponse.status).toBe(200);
    expect(localSuperResponse.headers.get("location")).toBeNull();
    expect(ssoCookieResponse.status).toBe(200);
    expect(ssoCookieResponse.headers.get("location")).toBeNull();
  });
});
