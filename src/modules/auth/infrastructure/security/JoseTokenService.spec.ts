import { SignJWT } from "jose";
import { describe, expect, it } from "vitest";
import { JoseTokenService } from "@/modules/auth/infrastructure/security/JoseTokenService";

const TEST_SECRET =
  "790742c9363235563ec9a127b4f4f89fb6de5270cd4e20794f34dd23d806f613";

describe("JoseTokenService (2-role SSO compatibility)", () => {
  it("should verify Takmir Digital JWT without email claim for ADMIN_LTMNU and SUPER_ADMIN", async () => {
    // Arrange
    const service = new JoseTokenService(TEST_SECRET, "8h");
    const adminToken = await new SignJWT({
      role: "ADMIN_LTMNU",
      mosqueId: null,
      sessionVersion: 2,
    })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject("usr-takmir-001")
      .setIssuedAt()
      .setExpirationTime("1h")
      .sign(new TextEncoder().encode(TEST_SECRET));

    const superToken = await new SignJWT({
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
    const verifiedAdmin = await service.verify(adminToken);
    const verifiedSuper = await service.verify(superToken);

    // Assert
    expect(verifiedAdmin).toEqual({
      sub: "usr-takmir-001",
      email: "",
      role: "ADMIN_LTMNU",
    });
    expect(verifiedSuper).toEqual({
      sub: "usr-super-01",
      email: "",
      role: "SUPER_ADMIN",
    });
  });

  it("should reject unsupported non-official roles such as PENGURUS_MASJID", async () => {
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

    // Act
    const verified = await service.verify(pengurusToken);

    // Assert
    expect(verified).toBeNull();
  });
});
