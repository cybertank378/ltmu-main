import { describe, expect, it } from "vitest";
import type { AuthenticatedActor } from "@/security/Permissions";
import { assertMasjidScope } from "@/security/scopeGuard";

describe("scopeGuard", () => {
  it("should return 403 Forbidden when Pengurus Masjid A accesses Masjid B", () => {
    // Arrange
    const actor: AuthenticatedActor = {
      userId: "usr-masjid-a",
      role: "PengurusMasjid",
      masjidId: "msj-a",
    };

    // Act
    const result = assertMasjidScope(actor, "msj-b");

    // Assert
    expect(result.isFailure).toBe(true);
    expect(result.getError().code).toBe("FORBIDDEN");
    expect(result.getError().statusCode).toBe(403);
  });

  it("should allow SuperAdmin and AdminLtmnu across any masjid scope", () => {
    // Arrange
    const admin: AuthenticatedActor = {
      userId: "usr-admin-ltmnu",
      role: "AdminLtmnu",
      masjidId: null,
    };

    // Act
    const result = assertMasjidScope(admin, "msj-b");

    // Assert
    expect(result.isSuccess).toBe(true);
  });
});
