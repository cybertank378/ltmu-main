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

  it("should forbid EDITOR from accessing /dashboard/keuangan", async () => {
    // Arrange
    const editorToken = await tokenService.sign({
      sub: "editor-1",
      email: "editor@ltmnukotatangerang.com",
      role: "EDITOR",
    });
    const request = new NextRequest(
      "https://ltmnukotatangerang.com/dashboard/keuangan",
      {
        headers: {
          cookie: `takmir_session=${editorToken}`,
        },
      },
    );

    // Act
    const response = await proxy(request);

    // Assert
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(
      "https://ltmnukotatangerang.com/dashboard?error=forbidden",
    );
  });

  it("should allow BENDAHARA to access /dashboard/keuangan but forbid /dashboard/audit-log", async () => {
    // Arrange
    const bendaharaToken = await tokenService.sign({
      sub: "bendahara-1",
      email: "bendahara@ltmnukotatangerang.com",
      role: "BENDAHARA",
    });
    const financeRequest = new NextRequest(
      "https://ltmnukotatangerang.com/dashboard/keuangan",
      {
        headers: {
          cookie: `takmir_session=${bendaharaToken}`,
        },
      },
    );
    const auditRequest = new NextRequest(
      "https://ltmnukotatangerang.com/dashboard/audit-log",
      {
        headers: {
          cookie: `takmir_session=${bendaharaToken}`,
        },
      },
    );

    // Act
    const financeResponse = await proxy(financeRequest);
    const auditResponse = await proxy(auditRequest);

    // Assert
    expect(financeResponse.status).toBe(200);
    expect(auditResponse.status).toBe(307);
    expect(auditResponse.headers.get("location")).toBe(
      "https://ltmnukotatangerang.com/dashboard?error=forbidden",
    );
  });
});
