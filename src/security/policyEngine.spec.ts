import { describe, expect, it } from "vitest";
import type { AuthenticatedActor } from "@/security/Permissions";
import { evaluatePolicy } from "@/security/policyEngine";

describe("policyEngine", () => {
  it("should return 403 Forbidden when Pengurus Masjid A attempts to mutate data belonging to Masjid B", () => {
    // Arrange
    const pengurusMasjidA: AuthenticatedActor = {
      userId: "usr-a",
      role: "PengurusMasjid",
      masjidId: "masjid-a",
    };

    // Act
    const result = evaluatePolicy(pengurusMasjidA, "finance:record", {
      targetMasjidId: "masjid-b",
    });

    // Assert
    expect(result.isFailure).toBe(true);
    expect(result.getError().code).toBe("FORBIDDEN");
    expect(result.getError().statusCode).toBe(403);
  });

  it("should allow Pengurus Masjid A to approve goods claim within Masjid A scope", () => {
    // Arrange
    const pengurusMasjidA: AuthenticatedActor = {
      userId: "usr-a",
      role: "PengurusMasjid",
      masjidId: "masjid-a",
    };

    // Act
    const result = evaluatePolicy(pengurusMasjidA, "campaign:approve_claim", {
      targetMasjidId: "masjid-a",
    });

    // Assert
    expect(result.isSuccess).toBe(true);
  });

  it("should return 401 Unauthorized when actor is null", () => {
    // Arrange
    const actor = null;

    // Act
    const result = evaluatePolicy(actor, "publication:create");

    // Assert
    expect(result.isFailure).toBe(true);
    expect(result.getError().code).toBe("UNAUTHORIZED");
    expect(result.getError().statusCode).toBe(401);
  });

  it("should return 403 Forbidden when BendaharaMasjid attempts to create CMS publication", () => {
    // Arrange
    const bendahara: AuthenticatedActor = {
      userId: "usr-bendahara",
      role: "BendaharaMasjid",
      masjidId: "masjid-a",
    };

    // Act
    const result = evaluatePolicy(bendahara, "publication:create");

    // Assert
    expect(result.isFailure).toBe(true);
    expect(result.getError().code).toBe("FORBIDDEN");
    expect(result.getError().statusCode).toBe(403);
  });
});
