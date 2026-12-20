import { describe, expect, it, vi } from "vitest";
import {
  type AssetHibahRepository,
  PublishAssetToHibahUseCase,
} from "@/modules/inventory/application/usecases/PublishAssetToHibahUseCase";
import type { AuditLoggerPort } from "@/security/auditLogger";
import type { AuthenticatedActor } from "@/security/Permissions";

describe("PublishAssetToHibahUseCase", () => {
  it("should publish masjid asset to LTMNU Hibah catalog with sourceAssetId reference", async () => {
    // Arrange
    const repository: AssetHibahRepository = {
      findAssetById: vi.fn().mockResolvedValue({
        id: "ast-karpet-01",
        masjidId: "masjid-a",
        assetCode: "AST-2026-001",
        name: "Karpet Sajadah Turki",
        category: "Perlengkapan Ibadah",
        condition: "LIKE_NEW",
        qty: 12,
        unit: "roll",
        isPublishedToHibah: false,
        linkedCampaignId: null,
      }),
      publishAssetToHibahTransaction: vi.fn().mockResolvedValue({
        assetId: "ast-karpet-01",
        campaignId: "cmp-hibah-01",
        campaignItemId: "item-hibah-01",
        sourceAssetId: "ast-karpet-01",
        slug: "hibah-ast-2026-001-karpet-sajadah-turki",
      }),
    };
    const auditLogger: AuditLoggerPort = {
      record: vi.fn().mockResolvedValue(undefined),
    };
    const actor: AuthenticatedActor = {
      userId: "usr-masjid-a",
      role: "PengurusMasjid",
      masjidId: "masjid-a",
    };
    const useCase = new PublishAssetToHibahUseCase(repository, auditLogger);

    // Act
    const result = await useCase.execute({
      actor,
      assetId: "ast-karpet-01",
      qtyToOffer: 10,
    });

    // Assert
    expect(result.isSuccess).toBe(true);
    expect(result.getValue().sourceAssetId).toBe("ast-karpet-01");
    expect(result.getValue().campaignId).toBe("cmp-hibah-01");
    expect(auditLogger.record).toHaveBeenCalledWith(
      expect.objectContaining({
        action: "ASSET_PUBLISHED_TO_HIBAH",
        resourceId: "ast-karpet-01",
      }),
    );
  });

  it("should reject publishing an asset already published to Hibah with 409 CONFLICT", async () => {
    // Arrange
    const repository: AssetHibahRepository = {
      findAssetById: vi.fn().mockResolvedValue({
        id: "ast-ac-01",
        masjidId: "masjid-a",
        assetCode: "AST-2026-002",
        name: "AC Split 2PK",
        category: "Elektronik",
        condition: "GOOD",
        qty: 2,
        unit: "unit",
        isPublishedToHibah: true,
        linkedCampaignId: "cmp-existing",
      }),
      publishAssetToHibahTransaction: vi.fn(),
    };
    const auditLogger: AuditLoggerPort = {
      record: vi.fn().mockResolvedValue(undefined),
    };
    const actor: AuthenticatedActor = {
      userId: "usr-masjid-a",
      role: "PengurusMasjid",
      masjidId: "masjid-a",
    };
    const useCase = new PublishAssetToHibahUseCase(repository, auditLogger);

    // Act
    const result = await useCase.execute({ actor, assetId: "ast-ac-01" });

    // Assert
    expect(result.isFailure).toBe(true);
    expect(result.getError().code).toBe("CONFLICT");
    expect(result.getError().statusCode).toBe(409);
  });
});
