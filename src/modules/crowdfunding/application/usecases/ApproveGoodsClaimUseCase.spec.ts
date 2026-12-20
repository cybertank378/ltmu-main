import { describe, expect, it, vi } from "vitest";
import { OptimisticLockError } from "@/core/errors/OptimisticLockError";
import { ApproveGoodsClaimUseCase } from "@/modules/crowdfunding/application/usecases/ApproveGoodsClaimUseCase";
import type { CrowdfundingRepository } from "@/modules/crowdfunding/domain/interfaces/CrowdfundingRepository";
import type { AuditLoggerPort } from "@/security/auditLogger";
import type { AuthenticatedActor } from "@/security/Permissions";

function createMocks() {
  const repository: CrowdfundingRepository = {
    findCampaignBySlug: vi.fn(),
    createCampaign: vi.fn(),
    listActiveCampaigns: vi.fn(),
    findItemWithCampaign: vi.fn(),
    createGoodsClaim: vi.fn(),
    findClaimWithItem: vi.fn(),
    approveClaimWithOptimisticLock: vi.fn(),
    rejectClaim: vi.fn(),
    confirmHandoverWithPrivateDocument: vi.fn(),
    settleDonationByPaymentRef: vi.fn(),
  };
  const auditLogger: AuditLoggerPort = {
    record: vi.fn().mockResolvedValue(undefined),
  };
  return { repository, auditLogger };
}

const pengurusMasjidA: AuthenticatedActor = {
  userId: "usr-masjid-a",
  role: "PengurusMasjid",
  masjidId: "masjid-a",
  ipAddress: "10.0.0.1",
};

describe("ApproveGoodsClaimUseCase", () => {
  it("should reduce qtyAvailable from 15 to 10 and mark claim APPROVED when Masjid A approves 5 roll sajadah for Mushola B", async () => {
    // Arrange
    const { repository, auditLogger } = createMocks();
    vi.mocked(repository.findClaimWithItem).mockResolvedValue({
      campaignMasjidId: "masjid-a",
      item: {
        id: "item-sajadah-01",
        campaignId: "cmp-01",
        itemName: "Sajadah Karpet Turki",
        category: "Perlengkapan Ibadah",
        condition: "LIKE_NEW",
        qtyTotal: 15,
        qtyAvailable: 15,
        unit: "roll",
        documentId: null,
        sourceAssetId: null,
        version: 1,
      },
      claim: {
        id: "clm-01",
        campaignItemId: "item-sajadah-01",
        campaignMasjidId: "masjid-a",
        requesterUserId: "usr-mushola-b",
        requesterMasjidId: "mushola-b",
        qtyRequested: 5,
        notes: "Kebutuhan shaf utama Mushola B",
        status: "PENDING",
        handoverDocumentId: null,
        reviewedByUserId: null,
        reviewedAt: null,
        handedOverAt: null,
        createdAt: "2026-12-14T08:00:00.000Z",
      },
    });
    vi.mocked(repository.approveClaimWithOptimisticLock).mockResolvedValue({
      claim: {
        id: "clm-01",
        campaignItemId: "item-sajadah-01",
        campaignMasjidId: "masjid-a",
        requesterUserId: "usr-mushola-b",
        requesterMasjidId: "mushola-b",
        qtyRequested: 5,
        notes: "Kebutuhan shaf utama Mushola B",
        status: "APPROVED",
        handoverDocumentId: null,
        reviewedByUserId: "usr-masjid-a",
        reviewedAt: "2026-12-14T09:00:00.000Z",
        handedOverAt: null,
        createdAt: "2026-12-14T08:00:00.000Z",
      },
      item: {
        id: "item-sajadah-01",
        campaignId: "cmp-01",
        itemName: "Sajadah Karpet Turki",
        category: "Perlengkapan Ibadah",
        condition: "LIKE_NEW",
        qtyTotal: 15,
        qtyAvailable: 10,
        unit: "roll",
        documentId: null,
        sourceAssetId: null,
        version: 2,
      },
    });
    const useCase = new ApproveGoodsClaimUseCase(repository, auditLogger);

    // Act
    const result = await useCase.execute({
      actor: pengurusMasjidA,
      payload: { claimId: "clm-01", decision: "APPROVE" },
    });

    // Assert
    expect(result.isSuccess).toBe(true);
    expect(result.getValue().claim.status).toBe("APPROVED");
    expect(result.getValue().item.qtyAvailable).toBe(10);
    expect(repository.approveClaimWithOptimisticLock).toHaveBeenCalledWith({
      claimId: "clm-01",
      itemId: "item-sajadah-01",
      expectedVersion: 1,
      qtyToDeduct: 5,
      reviewedByUserId: "usr-masjid-a",
    });
    expect(auditLogger.record).toHaveBeenCalledOnce();
  });

  it("should return 409 INSUFFICIENT_STOCK when requested quantity exceeds qtyAvailable", async () => {
    // Arrange
    const { repository, auditLogger } = createMocks();
    vi.mocked(repository.findClaimWithItem).mockResolvedValue({
      campaignMasjidId: "masjid-a",
      item: {
        id: "item-sajadah-01",
        campaignId: "cmp-01",
        itemName: "Sajadah Karpet Turki",
        category: "Perlengkapan Ibadah",
        condition: "LIKE_NEW",
        qtyTotal: 15,
        qtyAvailable: 3,
        unit: "roll",
        documentId: null,
        sourceAssetId: null,
        version: 4,
      },
      claim: {
        id: "clm-02",
        campaignItemId: "item-sajadah-01",
        campaignMasjidId: "masjid-a",
        requesterUserId: "usr-mushola-b",
        requesterMasjidId: "mushola-b",
        qtyRequested: 5,
        notes: null,
        status: "PENDING",
        handoverDocumentId: null,
        reviewedByUserId: null,
        reviewedAt: null,
        handedOverAt: null,
        createdAt: "2026-12-14T08:00:00.000Z",
      },
    });
    const useCase = new ApproveGoodsClaimUseCase(repository, auditLogger);

    // Act
    const result = await useCase.execute({
      actor: pengurusMasjidA,
      payload: { claimId: "clm-02", decision: "APPROVE" },
    });

    // Assert
    expect(result.isFailure).toBe(true);
    expect(result.getError().code).toBe("INSUFFICIENT_STOCK");
    expect(result.getError().statusCode).toBe(409);
    expect(repository.approveClaimWithOptimisticLock).not.toHaveBeenCalled();
  });

  it("should return 409 OPTIMISTIC_LOCK_CONFLICT on concurrent claim race condition", async () => {
    // Arrange
    const { repository, auditLogger } = createMocks();
    vi.mocked(repository.findClaimWithItem).mockResolvedValue({
      campaignMasjidId: "masjid-a",
      item: {
        id: "item-sajadah-01",
        campaignId: "cmp-01",
        itemName: "Sajadah Karpet Turki",
        category: "Perlengkapan Ibadah",
        condition: "LIKE_NEW",
        qtyTotal: 15,
        qtyAvailable: 10,
        unit: "roll",
        documentId: null,
        sourceAssetId: null,
        version: 2,
      },
      claim: {
        id: "clm-03",
        campaignItemId: "item-sajadah-01",
        campaignMasjidId: "masjid-a",
        requesterUserId: "usr-mushola-c",
        requesterMasjidId: "mushola-c",
        qtyRequested: 6,
        notes: null,
        status: "PENDING",
        handoverDocumentId: null,
        reviewedByUserId: null,
        reviewedAt: null,
        handedOverAt: null,
        createdAt: "2026-12-14T08:00:00.000Z",
      },
    });
    vi.mocked(repository.approveClaimWithOptimisticLock).mockRejectedValue(
      new OptimisticLockError("CampaignItem", "item-sajadah-01"),
    );
    const useCase = new ApproveGoodsClaimUseCase(repository, auditLogger);

    // Act
    const result = await useCase.execute({
      actor: pengurusMasjidA,
      payload: { claimId: "clm-03", decision: "APPROVE" },
    });

    // Assert
    expect(result.isFailure).toBe(true);
    expect(result.getError().code).toBe("OPTIMISTIC_LOCK_CONFLICT");
    expect(result.getError().statusCode).toBe(409);
  });

  it("should return 403 FORBIDDEN when Pengurus Masjid B tries to approve claim belonging to Masjid A", async () => {
    // Arrange
    const { repository, auditLogger } = createMocks();
    const pengurusMasjidB: AuthenticatedActor = {
      userId: "usr-masjid-b",
      role: "PengurusMasjid",
      masjidId: "masjid-b",
    };
    vi.mocked(repository.findClaimWithItem).mockResolvedValue({
      campaignMasjidId: "masjid-a",
      item: {
        id: "item-sajadah-01",
        campaignId: "cmp-01",
        itemName: "Sajadah Karpet Turki",
        category: "Perlengkapan Ibadah",
        condition: "LIKE_NEW",
        qtyTotal: 15,
        qtyAvailable: 15,
        unit: "roll",
        documentId: null,
        sourceAssetId: null,
        version: 1,
      },
      claim: {
        id: "clm-04",
        campaignItemId: "item-sajadah-01",
        campaignMasjidId: "masjid-a",
        requesterUserId: "usr-mushola-c",
        requesterMasjidId: "mushola-c",
        qtyRequested: 2,
        notes: null,
        status: "PENDING",
        handoverDocumentId: null,
        reviewedByUserId: null,
        reviewedAt: null,
        handedOverAt: null,
        createdAt: "2026-12-14T08:00:00.000Z",
      },
    });
    const useCase = new ApproveGoodsClaimUseCase(repository, auditLogger);

    // Act
    const result = await useCase.execute({
      actor: pengurusMasjidB,
      payload: { claimId: "clm-04", decision: "APPROVE" },
    });

    // Assert
    expect(result.isFailure).toBe(true);
    expect(result.getError().code).toBe("FORBIDDEN");
    expect(result.getError().statusCode).toBe(403);
  });
});
