import { describe, expect, it } from "vitest";
import type { AuthenticatedActor } from "@/security/Permissions";
import {
  canAccessPrivateDocument,
  type PrivateDocumentDescriptor,
  resolveSafePrivateFilePath,
} from "@/security/privateFileGuard";

const handoverDocument: PrivateDocumentDescriptor = {
  id: "doc-handover-01",
  storagePath: "handovers/masjid-a/berita-acara.pdf",
  fileName: "berita-acara.pdf",
  mimeType: "application/pdf",
  ownerUserId: "usr-masjid-a",
  masjidId: "masjid-a",
  accessPolicy: "MASJID_SCOPE",
};

describe("privateFileGuard", () => {
  it("should return 401 Unauthorized when accessing private handover document without session", () => {
    // Arrange
    const actor = null;

    // Act
    const result = canAccessPrivateDocument(actor, handoverDocument);

    // Assert
    expect(result.isFailure).toBe(true);
    expect(result.getError().code).toBe("UNAUTHORIZED");
    expect(result.getError().statusCode).toBe(401);
  });

  it("should return 403 Forbidden when Pengurus Masjid B attempts to access Masjid A private document", () => {
    // Arrange
    const pengurusMasjidB: AuthenticatedActor = {
      userId: "usr-masjid-b",
      role: "PengurusMasjid",
      masjidId: "masjid-b",
    };

    // Act
    const result = canAccessPrivateDocument(pengurusMasjidB, handoverDocument);

    // Assert
    expect(result.isFailure).toBe(true);
    expect(result.getError().code).toBe("FORBIDDEN");
    expect(result.getError().statusCode).toBe(403);
  });

  it("should allow same-masjid pengurus and reject path traversal attempts", () => {
    // Arrange
    const pengurusMasjidA: AuthenticatedActor = {
      userId: "usr-bendahara-a",
      role: "BendaharaMasjid",
      masjidId: "masjid-a",
    };

    // Act
    const accessResult = canAccessPrivateDocument(
      pengurusMasjidA,
      handoverDocument,
    );
    const traversalPath = resolveSafePrivateFilePath(
      "./storage/private",
      "../../.env",
    );
    const validPath = resolveSafePrivateFilePath(
      "./storage/private",
      "handovers/masjid-a/berita-acara.pdf",
    );

    // Assert
    expect(accessResult.isSuccess).toBe(true);
    expect(traversalPath).toBeNull();
    expect(validPath).not.toBeNull();
  });
});
