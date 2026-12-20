import { describe, expect, it, vi } from "vitest";
import { ConfirmHandoverUseCase } from "@/modules/crowdfunding/application/usecases/ConfirmHandoverUseCase";
import type { CrowdfundingRepository } from "@/modules/crowdfunding/domain/interfaces/CrowdfundingRepository";
import type { AuditLoggerPort } from "@/security/auditLogger";
import type { AuthenticatedActor } from "@/security/Permissions";

describe("ConfirmHandoverUseCase", () => {
  it("should store handover proof as private document and transition claim status to HANDED_OVER", async () => {
    // Arrange
    const repository: CrowdfundingRepository = {
      findCampaignBySlug: vi.fn(),
      createCampaign: vi.fn(),
      listActiveCampaigns: vi.fn(),
      findItemWithCampaign: vi.fn(),
      createGoodsClaim: vi.fn(),
      findClaimWithItem: vi.fn().mockResolvedValue({
        campaignMasjidId: "masjid-a",
        item: {
          id: "item-01",
          campaignId: "cmp-01",
          itemName: "Sajadah Karpet",
          category: "Ibadah",
          condition: "GOOD",
          qtyTotal: 15,
          qtyAvailable: 10,
          unit: "roll",
          documentId: null,
          sourceAssetId: null,
          version: 2,
        },
        claim: {
          id: "clm-01",
          campaignItemId: "item-01",
          campaignMasjidId: "masjid-a",
          requesterUserId: "usr-b",
          requesterMasjidId: "mushola-b",
          qtyRequested: 5,
          notes: null,
          status: "APPROVED",
          handoverDocumentId: null,
          reviewedByUserId: "usr-a",
          reviewedAt: "2026-12-14T09:00:00.000Z",
          handedOverAt: null,
          createdAt: "2026-12-14T08:00:00.000Z",
        },
      }),
      approveClaimWithOptimisticLock: vi.fn(),
      rejectClaim: vi.fn(),
      confirmHandoverWithPrivateDocument: vi.fn().mockResolvedValue({
        id: "clm-01",
        campaignItemId: "item-01",
        campaignMasjidId: "masjid-a",
        requesterUserId: "usr-b",
        requesterMasjidId: "mushola-b",
        qtyRequested: 5,
        notes: null,
        status: "HANDED_OVER",
        handoverDocumentId: "doc-private-99",
        reviewedByUserId: "usr-a",
        reviewedAt: "2026-12-14T09:00:00.000Z",
        handedOverAt: "2026-12-14T10:00:00.000Z",
        createdAt: "2026-12-14T08:00:00.000Z",
      }),
      settleDonationByPaymentRef: vi.fn(),
    };
    const auditLogger: AuditLoggerPort = {
      record: vi.fn().mockResolvedValue(undefined),
    };
    const actor: AuthenticatedActor = {
      userId: "usr-a",
      role: "PengurusMasjid",
      masjidId: "masjid-a",
    };
    const useCase = new ConfirmHandoverUseCase(repository, auditLogger);

    // Act
    const result = await useCase.execute({
      actor,
      payload: {
        claimId: "clm-01",
        proofStoragePath: "handovers/masjid-a/ba-01.jpg",
        proofFileName: "ba-01.jpg",
        proofMimeType: "image/jpeg",
      },
    });

    // Assert
    expect(result.isSuccess).toBe(true);
    expect(result.getValue().status).toBe("HANDED_OVER");
    expect(result.getValue().handoverDocumentId).toBe("doc-private-99");
    expect(auditLogger.record).toHaveBeenCalledOnce();
  });
});
