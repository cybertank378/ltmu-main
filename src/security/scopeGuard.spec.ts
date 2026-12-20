import { describe, expect, it } from "vitest";
import { assertMasjidScope } from "@/security/scopeGuard";

describe("scopeGuard", () => {
  it("should return 403 Forbidden when Public role attempts cross-masjid access", () => {
    // Arrange
    const actor = {
      userId: "usr-public",
      role: "Public" as const,
      masjidId: "msj-a",
    };

    // Act
    const result = assertMasjidScope(actor, "msj-b");

    // Assert
    expect(result.isFailure).toBe(true);
    expect(result.getError().statusCode).toBe(403);
  });

  it("should allow SuperAdmin and AdminLtmnu global scope across all masjids", () => {
    // Arrange
    const superAdmin = {
      userId: "usr-super",
      role: "SuperAdmin" as const,
      masjidId: null,
    };
    const adminLtmnu = {
      userId: "usr-admin",
      role: "AdminLtmnu" as const,
      masjidId: null,
    };

    // Act
    const superResult = assertMasjidScope(superAdmin, "msj-b");
    const adminResult = assertMasjidScope(adminLtmnu, "msj-b");

    // Assert
    expect(superResult.isSuccess).toBe(true);
    expect(adminResult.isSuccess).toBe(true);
  });
});
