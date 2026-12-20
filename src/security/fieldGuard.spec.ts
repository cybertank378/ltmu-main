import { describe, expect, it } from "vitest";
import { canAccessRoute, filterFieldsByRole } from "@/security/fieldGuard";

describe("fieldGuard", () => {
  it("should strip disallowed mass-assignment fields for AdminLtmnu", () => {
    // Arrange
    const payload = {
      type: "GOODS",
      title: "Hibah Karpet",
      description: "Karpet masjid layak pakai",
      targetAmount: 0,
      status: "OPEN",
      isVerified: true,
      masjidId: "hacked-masjid-id",
    };

    // Act
    const sanitized = filterFieldsByRole("AdminLtmnu", "campaign", payload);

    // Assert
    expect(sanitized).toEqual({
      type: "GOODS",
      title: "Hibah Karpet",
      description: "Karpet masjid layak pakai",
      targetAmount: 0,
      status: "OPEN",
    });
    expect(sanitized).not.toHaveProperty("isVerified");
    expect(sanitized).not.toHaveProperty("masjidId");
  });

  it("should enforce dashboard route access per official role (SuperAdmin & AdminLtmnu)", () => {
    // Arrange & Act
    const adminFinance = canAccessRoute("AdminLtmnu", "/dashboard/keuangan");
    const adminAudit = canAccessRoute("AdminLtmnu", "/dashboard/audit-log");
    const superAudit = canAccessRoute("SuperAdmin", "/dashboard/audit-log");

    // Assert
    expect(adminFinance).toBe(true);
    expect(adminAudit).toBe(false);
    expect(superAudit).toBe(true);
  });
});
