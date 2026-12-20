import { describe, expect, it } from "vitest";
import { formatServerLogEntry, REDACTED_PLACEHOLDER } from "@/libs/serverLog";

describe("serverLog", () => {
  it("should redact passwords, tokens, cookies, OTP, and phone/WhatsApp numbers from log output", () => {
    // Arrange
    const sensitiveContext = {
      actorUserId: "usr-01",
      password: "SuperSecretPassword1!",
      accessToken: "eyJhbGciOiJIUzI1NiJ9.secret",
      takmir_session: "session-jwt-value",
      cookie: "takmir_session=abc123",
      nested: {
        whatsappNumber: "+628123456789",
        otp: "123456",
        safeField: "Masjid Al-A'zhom",
      },
    };

    // Act
    const serialized = formatServerLogEntry(
      "info",
      "Auth request processed",
      sensitiveContext,
    );

    // Assert
    expect(serialized).not.toContain("SuperSecretPassword1!");
    expect(serialized).not.toContain("eyJhbGciOiJIUzI1NiJ9.secret");
    expect(serialized).not.toContain("session-jwt-value");
    expect(serialized).not.toContain("+628123456789");
    expect(serialized).not.toContain("123456");
    expect(serialized).toContain(REDACTED_PLACEHOLDER);
    expect(serialized).toContain("Masjid Al-A'zhom");
  });
});
