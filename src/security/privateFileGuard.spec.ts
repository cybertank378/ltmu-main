import { describe, expect, it } from "vitest";
import {
  canAccessPrivateDocument,
  type PrivateDocumentDescriptor,
} from "@/security/privateFileGuard";

const SAMPLE_DOC: PrivateDocumentDescriptor = {
  id: "doc-1",
  storagePath: "receipts/doc-1.pdf",
  fileName: "doc-1.pdf",
  mimeType: "application/pdf",
  ownerUserId: "usr-1",
  masjidId: "msj-a",
  accessPolicy: "MASJID_SCOPE",
};

describe("privateFileGuard", () => {
  it("should return 401 when unauthenticated user requests private document", () => {
    // Arrange & Act
    const result = canAccessPrivateDocument(null, SAMPLE_DOC);

    // Assert
    expect(result.isFailure).toBe(true);
    expect(result.getError().statusCode).toBe(401);
  });

  it("should allow SuperAdmin and AdminLtmnu to access private documents", () => {
    // Arrange
    const admin = {
      userId: "usr-admin",
      role: "AdminLtmnu" as const,
      masjidId: null,
    };
    const superAdmin = {
      userId: "usr-super",
      role: "SuperAdmin" as const,
      masjidId: null,
    };

    // Act
    const adminRes = canAccessPrivateDocument(admin, SAMPLE_DOC);
    const superRes = canAccessPrivateDocument(superAdmin, SAMPLE_DOC);

    // Assert
    expect(adminRes.isSuccess).toBe(true);
    expect(superRes.isSuccess).toBe(true);
  });

  it("should return 403 Forbidden when Public role attempts to access private document", () => {
    // Arrange
    const publicActor = {
      userId: "usr-public",
      role: "Public" as const,
      masjidId: "msj-b",
    };

    // Act
    const result = canAccessPrivateDocument(publicActor, SAMPLE_DOC);

    // Assert
    expect(result.isFailure).toBe(true);
    expect(result.getError().statusCode).toBe(403);
  });
});
