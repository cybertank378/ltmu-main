import { describe, expect, it } from "vitest";
import { evaluatePolicy } from "@/security/policyEngine";

describe("policyEngine (2-role RBAC)", () => {
  it("should allow AdminLtmnu to create publications and record finance ledger", () => {
    // Arrange
    const admin = {
      userId: "usr-admin-1",
      role: "AdminLtmnu" as const,
      masjidId: null,
    };

    // Act
    const pubResult = evaluatePolicy(admin, "publication:create");
    const finResult = evaluatePolicy(admin, "finance:record");

    // Assert
    expect(pubResult.isSuccess).toBe(true);
    expect(finResult.isSuccess).toBe(true);
  });

  it("should return 403 Forbidden when AdminLtmnu attempts SuperAdmin-only audit:read or tenant:manage", () => {
    // Arrange
    const admin = {
      userId: "usr-admin-1",
      role: "AdminLtmnu" as const,
      masjidId: null,
    };

    // Act
    const auditResult = evaluatePolicy(admin, "audit:read");
    const tenantResult = evaluatePolicy(admin, "tenant:manage");

    // Assert
    expect(auditResult.isFailure).toBe(true);
    expect(auditResult.getError().statusCode).toBe(403);
    expect(tenantResult.isFailure).toBe(true);
    expect(tenantResult.getError().statusCode).toBe(403);
  });

  it("should return 401 Unauthorized when actor is null", () => {
    // Arrange & Act
    const result = evaluatePolicy(null, "publication:create");

    // Assert
    expect(result.isFailure).toBe(true);
    expect(result.getError().statusCode).toBe(401);
  });

  it("should return 403 Forbidden when Public role attempts to create CMS publication", () => {
    // Arrange
    const publicActor = {
      userId: "usr-public",
      role: "Public" as const,
      masjidId: null,
    };

    // Act
    const result = evaluatePolicy(publicActor, "publication:create");

    // Assert
    expect(result.isFailure).toBe(true);
    expect(result.getError().statusCode).toBe(403);
  });
});
