import { describe, expect, it } from "vitest";
import { canAccessRoute, filterFieldsByRole } from "@/security/fieldGuard";

describe("fieldGuard", () => {
  it("should strip disallowed mass-assignment fields for PengurusMasjid", () => {
    // Arrange
    const rawPayload = {
      type: "GOODS_OFFER",
      title: "Hibah 15 Roll Sajadah",
      description: "Kondisi sangat baik",
      status: "PUBLISHED",
      isPremium: true,
      role: "SuperAdmin",
    };

    // Act
    const sanitized = filterFieldsByRole(
      "PengurusMasjid",
      "campaign",
      rawPayload,
    );

    // Assert
    expect(sanitized).toEqual({
      type: "GOODS_OFFER",
      title: "Hibah 15 Roll Sajadah",
      description: "Kondisi sangat baik",
    });
    expect(sanitized).not.toHaveProperty("status");
    expect(sanitized).not.toHaveProperty("isPremium");
    expect(sanitized).not.toHaveProperty("role");
  });

  it("should enforce dashboard route access per role", () => {
    // Arrange
    const financePath = "/dashboard/finance/ledger";
    const auditPath = "/dashboard/audit";

    // Act
    const bendaharaCanFinance = canAccessRoute("BendaharaMasjid", financePath);
    const bendaharaCanAudit = canAccessRoute("BendaharaMasjid", auditPath);

    // Assert
    expect(bendaharaCanFinance).toBe(true);
    expect(bendaharaCanAudit).toBe(false);
  });
});
