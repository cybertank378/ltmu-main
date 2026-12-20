import { NextResponse } from "next/server";
import { describe, expect, it } from "vitest";
import {
  attachSsoCookies,
  clearSsoCookies,
  type SsoCookieConfig,
} from "@/modules/auth/infrastructure/http/ssoCookie";

const testCookieConfig: SsoCookieConfig = {
  domain: ".ltmnukotatangerang.com",
  secure: true,
  authCookieName: "takmir_session",
  refreshCookieName: "refresh_token",
  accessTokenMaxAgeSeconds: 86400,
  refreshTokenMaxAgeSeconds: 2592000,
};

describe("ssoCookie", () => {
  it("should attach takmir_session and refresh_token with Domain=.ltmnukotatangerang.com, HttpOnly, Secure, SameSite=Lax", () => {
    // Arrange
    const response = NextResponse.json({ ok: true });

    // Act
    attachSsoCookies(
      response,
      {
        accessToken: "access-abc",
        refreshToken: "refresh-xyz",
        expiresIn: 1800,
      },
      testCookieConfig,
    );

    // Assert
    const authCookie = response.cookies.get("takmir_session");
    const refreshCookie = response.cookies.get("refresh_token");
    const setCookieHeader = response.headers.getSetCookie().join("; ");

    expect(authCookie?.value).toBe("access-abc");
    expect(refreshCookie?.value).toBe("refresh-xyz");
    expect(setCookieHeader).toContain("Domain=.ltmnukotatangerang.com");
    expect(setCookieHeader).toContain("HttpOnly");
    expect(setCookieHeader).toContain("Secure");
    expect(setCookieHeader.toLowerCase()).toContain("samesite=lax");
  });

  it("should clear SSO cookies with Max-Age=0 across shared domain on logout", () => {
    // Arrange
    const response = NextResponse.json({ ok: true });

    // Act
    clearSsoCookies(response, testCookieConfig);

    // Assert
    const setCookieHeaders = response.headers.getSetCookie();
    expect(setCookieHeaders).toHaveLength(2);
    for (const header of setCookieHeaders) {
      expect(header).toContain("Domain=.ltmnukotatangerang.com");
      expect(header).toContain("Max-Age=0");
      expect(header).toContain("HttpOnly");
      expect(header).toContain("Secure");
    }
  });

  it("should omit Domain and Secure flags on localhost so local dev browsers accept takmir_session", () => {
    // Arrange
    const response = NextResponse.json({ ok: true });

    // Act
    attachSsoCookies(
      response,
      {
        accessToken: "local-jwt",
        expiresIn: 86400,
      },
      testCookieConfig,
      "localhost:3000",
    );

    // Assert
    const setCookieHeader = response.headers.getSetCookie().join("; ");
    expect(setCookieHeader).toContain("takmir_session=local-jwt");
    expect(setCookieHeader).toContain("HttpOnly");
    expect(setCookieHeader).not.toContain("Domain=");
    expect(setCookieHeader).not.toContain("Secure");
  });
});
