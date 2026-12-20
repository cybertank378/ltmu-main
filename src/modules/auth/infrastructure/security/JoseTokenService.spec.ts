import { SignJWT } from "jose";
import { describe, expect, it } from "vitest";
import { JoseTokenService } from "@/modules/auth/infrastructure/security/JoseTokenService";

const TEST_SECRET =
  "790742c9363235563ec9a127b4f4f89fb6de5270cd4e20794f34dd23d806f613";

describe("JoseTokenService (SSO compatibility)", () => {
  it("should verify Takmir Digital JWT without email claim and normalize ADMIN_LTMNU to EDITOR", async () => {
    // Arrange
    const service = new JoseTokenService(TEST_SECRET, "8h");
    const takmirToken = await new SignJWT({
      role: "ADMIN_LTMNU",
      mosqueId: null,
      sessionVersion: 2,
    })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject("usr-takmir-001")
      .setIssuedAt()
      .setExpirationTime("1h")
      .sign(new TextEncoder().encode(TEST_SECRET));

    // Act
    const verified = await service.verify(takmirToken);

    // Assert
    expect(verified).toEqual({
      sub: "usr-takmir-001",
      email: "",
      role: "EDITOR",
    });
  });

  it("should normalize PENGURUS_MASJID to AUTHOR and keep SUPER_ADMIN intact", async () => {
    // Arrange
    const service = new JoseTokenService(TEST_SECRET, "8h");
    const pengurusToken = await new SignJWT({
      role: "PENGURUS_MASJID",
      mosqueId: "msj-1",
      sessionVersion: 1,
    })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject("usr-pengurus-01")
      .setIssuedAt()
      .setExpirationTime("1h")
      .sign(new TextEncoder().encode(TEST_SECRET));

    const superAdminToken = await new SignJWT({
      role: "SUPER_ADMIN",
      mosqueId: null,
      sessionVersion: 1,
    })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject("usr-super-01")
      .setIssuedAt()
      .setExpirationTime("1h")
      .sign(new TextEncoder().encode(TEST_SECRET));

    // Act
    const pengurusVerified = await service.verify(pengurusToken);
    const superVerified = await service.verify(superAdminToken);

    // Assert
    expect(pengurusVerified?.role).toBe("AUTHOR");
    expect(superVerified?.role).toBe("SUPER_ADMIN");
  });
});
