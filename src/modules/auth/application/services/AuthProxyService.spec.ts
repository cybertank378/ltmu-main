import { describe, expect, it, vi } from "vitest";
import { AuthProxyService } from "@/modules/auth/application/services/AuthProxyService";
import type { AuthUpstreamClient } from "@/modules/auth/domain/interfaces/AuthUpstreamClient";

describe("AuthProxyService", () => {
  it("should forward login identifier/password to Takmir Digital and extract takmir_session from Set-Cookie", async () => {
    // Arrange
    const mockUpstream: AuthUpstreamClient = {
      post: vi.fn().mockResolvedValue({
        status: 200,
        ok: true,
        setCookies: [
          "takmir_session=jwt-from-takmir-cookie; Path=/; HttpOnly; SameSite=Lax; Max-Age=86400",
        ],
        body: {
          ok: true,
          data: {
            user: {
              id: "usr-01",
              name: "Takmir Masjid Al-Ikhlas",
              email: "takmir@ltmnukotatangerang.com",
              role: "PengurusMasjid",
              mosqueId: "msj-101",
              is_premium: true,
              subdomain_slug: "al-ikhlas",
            },
          },
        },
      }),
    };
    const service = new AuthProxyService(mockUpstream);

    // Act
    const result = await service.login({
      identifier: "takmir@ltmnukotatangerang.com",
      password: "SecretPassword1!",
    });

    // Assert
    expect(mockUpstream.post).toHaveBeenCalledWith("/auth/login", {
      identifier: "takmir@ltmnukotatangerang.com",
      password: "SecretPassword1!",
    });
    expect(result.isSuccess).toBe(true);
    expect(result.getValue()).toEqual({
      accessToken: "jwt-from-takmir-cookie",
      user: {
        id: "usr-01",
        name: "Takmir Masjid Al-Ikhlas",
        email: "takmir@ltmnukotatangerang.com",
        role: "PengurusMasjid",
        masjidId: "msj-101",
        isPremium: true,
        subdomainSlug: "al-ikhlas",
      },
    });
  });

  it("should map 401 Unauthorized response from Takmir Digital accurately", async () => {
    // Arrange
    const mockUpstream: AuthUpstreamClient = {
      post: vi.fn().mockResolvedValue({
        status: 401,
        ok: false,
        body: { message: "Kredensial tidak cocok." },
      }),
    };
    const service = new AuthProxyService(mockUpstream);

    // Act
    const result = await service.login({
      identifier: "wrong@ltmnukotatangerang.com",
      password: "WrongPassword1!",
    });

    // Assert
    expect(result.isFailure).toBe(true);
    expect(result.getError()).toEqual({
      code: "UNAUTHORIZED",
      statusCode: 401,
      message: "Kredensial tidak cocok.",
    });
  });

  it("should map 422 Unprocessable Entity validation errors accurately on register", async () => {
    // Arrange
    const mockUpstream: AuthUpstreamClient = {
      post: vi.fn().mockResolvedValue({
        status: 422,
        ok: false,
        body: {
          message: "Validasi gagal.",
          errors: {
            email: ["Email sudah terdaftar."],
          },
        },
      }),
    };
    const service = new AuthProxyService(mockUpstream);

    // Act
    const result = await service.register({
      managerName: "Pengurus Baru",
      email: "existing@ltmnukotatangerang.com",
      phone: "081234567890",
      username: "pengurusbaru",
      password: "Password123!",
      worshipPlaceType: "MASJID",
      mosqueName: "Masjid Al-Ikhlas",
      districtCode: "367113",
      subDistrictCode: "3671131001",
      fullAddress: "Jl. Jenderal Sudirman No. 1, Kota Tangerang",
    });

    // Assert
    expect(result.isFailure).toBe(true);
    expect(result.getError()).toEqual({
      code: "VALIDATION_ERROR",
      statusCode: 422,
      message: "Validasi gagal.",
      details: {
        email: ["Email sudah terdaftar."],
      },
    });
  });

  it("should map 502 UPSTREAM_UNAVAILABLE when upstream throws network error", async () => {
    // Arrange
    const mockUpstream: AuthUpstreamClient = {
      post: vi.fn().mockRejectedValue(new Error("ECONNREFUSED")),
    };
    const service = new AuthProxyService(mockUpstream);

    // Act
    const result = await service.login({
      identifier: "takmir@ltmnukotatangerang.com",
      password: "Password123!",
    });

    // Assert
    expect(result.isFailure).toBe(true);
    expect(result.getError().code).toBe("UPSTREAM_UNAVAILABLE");
    expect(result.getError().statusCode).toBe(502);
  });

  it("should forward verify-email OTP, forgot-password, reset-password, change-password, and logout with takmir_session cookie", async () => {
    // Arrange
    const mockUpstream: AuthUpstreamClient = {
      post: vi.fn().mockResolvedValue({
        status: 200,
        ok: true,
        body: { ok: true, message: "OK" },
      }),
    };
    const service = new AuthProxyService(mockUpstream);

    // Act
    const verifyRes = await service.verifyEmail({
      email: "a@b.com",
      otp: "123456",
    });
    const forgotRes = await service.forgotPassword({ email: "a@b.com" });
    const resetRes = await service.resetPassword({
      email: "a@b.com",
      otp: "654321",
      newPassword: "NewPassword1!",
      confirmPassword: "NewPassword1!",
    });
    const changeRes = await service.changePassword({
      currentPassword: "OldPassword1!",
      newPassword: "NewPassword1!",
      confirmPassword: "NewPassword1!",
      sessionToken: "sess-jwt-1",
    });
    const logoutRes = await service.logout({
      accessToken: "sess-jwt-1",
    });

    // Assert
    expect(verifyRes.isSuccess).toBe(true);
    expect(forgotRes.isSuccess).toBe(true);
    expect(resetRes.isSuccess).toBe(true);
    expect(changeRes.isSuccess).toBe(true);
    expect(logoutRes.isSuccess).toBe(true);
    expect(mockUpstream.post).toHaveBeenCalledWith("/auth/verify-email", {
      email: "a@b.com",
      otp: "123456",
    });
    expect(mockUpstream.post).toHaveBeenCalledWith(
      "/auth/change-password",
      {
        currentPassword: "OldPassword1!",
        newPassword: "NewPassword1!",
        confirmPassword: "NewPassword1!",
      },
      { Cookie: "takmir_session=sess-jwt-1" },
    );
    expect(mockUpstream.post).toHaveBeenCalledWith(
      "/auth/logout",
      {},
      {
        Cookie: "takmir_session=sess-jwt-1",
        Authorization: "Bearer sess-jwt-1",
      },
    );
  });
});
