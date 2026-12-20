import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { AuthProxyService } from "@/modules/auth/application/services/AuthProxyService";
import { AuthBffController } from "@/modules/auth/infrastructure/http/AuthBffController";

describe("AuthBffController.devLogin security guard", () => {
  const originalNodeEnv = process.env.NODE_ENV;

  afterEach(() => {
    vi.stubEnv("NODE_ENV", originalNodeEnv ?? "test");
  });

  it("should reject /api/auth/dev-login with 403 Forbidden when NODE_ENV=production", async () => {
    // Arrange
    vi.stubEnv("NODE_ENV", "production");
    const mockAuthService = {
      devLogin: vi.fn(),
    } as unknown as AuthProxyService;
    const controller = new AuthBffController(mockAuthService);
    const request = new NextRequest(
      "https://ltmnukotatangerang.com/api/auth/dev-login",
      {
        method: "POST",
        headers: {
          "content-type": "application/json",
          origin: "https://ltmnukotatangerang.com",
        },
        body: JSON.stringify({ role: "SUPER_ADMIN" }),
      },
    );

    // Act
    const response = await controller.devLogin(request);

    // Assert
    expect(response.status).toBe(403);
    expect(mockAuthService.devLogin).not.toHaveBeenCalled();
  });
});
