import { describe, expect, it, vi } from "vitest";
import { UnauthorizedRoleError } from "../../../src/core/errors/AuthError";
import { RecordAuditLogUseCase } from "../../../src/modules/audit/application/usecases/RecordAuditLogUseCase";
import type { AuditLogRepository } from "../../../src/modules/audit/domain/interfaces/AuditLogInterfaces";
import { DonationDomainError } from "../../../src/modules/donation/application/usecases/CreateDonationUseCase";
import { VerifyDonationUseCase } from "../../../src/modules/donation/application/usecases/VerifyDonationUseCase";
import type {
  CrowdfundingRepository,
  DonationRecord,
} from "../../../src/modules/donation/domain/interfaces/DonationInterfaces";

function createMocks() {
  const repo: CrowdfundingRepository = {
    listCampaigns: vi.fn(),
    findCampaignById: vi.fn(),
    findCampaignBySlug: vi.fn(),
    upsertCampaign: vi.fn(),
    listDonations: vi.fn(),
    findDonationById: vi.fn(),
    createDonation: vi.fn(),
    verifyDonationAtomically: vi.fn(),
    rejectDonation: vi.fn(),
  };

  const auditRepo: AuditLogRepository = {
    create: vi.fn(),
    findById: vi.fn(),
    listRecent: vi.fn(),
    restoreSnapshot: vi.fn(),
  };

  return { repo, auditRepo };
}

const pendingDonation: DonationRecord = {
  id: "don-100",
  crowdfundingCampaignId: "camp-1",
  campaignTitle: "Kafalah Marbot Kota Tangerang",
  donorName: "Hamba Allah",
  isAnonymous: true,
  donorEmail: null,
  donorPhone: null,
  amount: 250_000,
  prayer: "Semoga bermanfaat",
  paymentRef: "TRF-100",
  status: "PENDING",
  verifiedById: null,
  verifiedAt: null,
  financialTransactionId: null,
  createdAt: new Date("2026-06-01T00:00:00.000Z"),
};

describe("VerifyDonationUseCase", () => {
  it("should atomically verify donation, increment campaign balance, record ledger entry, and write VERIFY audit log", async () => {
    // Arrange
    const { repo, auditRepo } = createMocks();
    vi.mocked(repo.findDonationById).mockResolvedValue(pendingDonation);
    vi.mocked(repo.verifyDonationAtomically).mockResolvedValue({
      donation: {
        ...pendingDonation,
        status: "VERIFIED",
        verifiedById: "bendahara-1",
        verifiedAt: new Date("2026-06-02T00:00:00.000Z"),
        financialTransactionId: "tx-500",
      },
      transactionId: "tx-500",
      updatedCollectedAmount: 5_250_000,
    });
    const useCase = new VerifyDonationUseCase(
      repo,
      new RecordAuditLogUseCase(auditRepo),
    );

    // Act
    const result = await useCase.execute({
      donationId: "don-100",
      actorId: "bendahara-1",
      actorRole: "BENDAHARA",
    });

    // Assert
    expect(repo.verifyDonationAtomically).toHaveBeenCalledWith(
      expect.objectContaining({
        donationId: "don-100",
        verifiedById: "bendahara-1",
        category: "Infaq Crowdfunding",
      }),
    );
    expect(auditRepo.create).toHaveBeenCalledWith(
      expect.objectContaining({
        actorId: "bendahara-1",
        actorRole: "BENDAHARA",
        entityType: "Donation",
        entityId: "don-100",
        action: "VERIFY",
      }),
    );
    expect(result.transactionId).toBe("tx-500");
    expect(result.updatedCollectedAmount).toBe(5_250_000);
  });

  it("should reject duplicate verification when donation is already VERIFIED", async () => {
    // Arrange
    const { repo, auditRepo } = createMocks();
    vi.mocked(repo.findDonationById).mockResolvedValue({
      ...pendingDonation,
      status: "VERIFIED",
    });
    const useCase = new VerifyDonationUseCase(
      repo,
      new RecordAuditLogUseCase(auditRepo),
    );

    // Act & Assert
    await expect(
      useCase.execute({
        donationId: "don-100",
        actorId: "super-1",
        actorRole: "SUPER_ADMIN",
      }),
    ).rejects.toThrow(DonationDomainError);
    expect(repo.verifyDonationAtomically).not.toHaveBeenCalled();
  });

  it("should reject verification attempts from EDITOR or AUTHOR roles", async () => {
    // Arrange
    const { repo, auditRepo } = createMocks();
    const useCase = new VerifyDonationUseCase(
      repo,
      new RecordAuditLogUseCase(auditRepo),
    );

    // Act & Assert
    await expect(
      useCase.execute({
        donationId: "don-100",
        actorId: "editor-1",
        actorRole: "EDITOR",
      }),
    ).rejects.toThrow(UnauthorizedRoleError);

    await expect(
      useCase.execute({
        donationId: "don-100",
        actorId: "author-1",
        actorRole: "AUTHOR",
      }),
    ).rejects.toThrow(UnauthorizedRoleError);

    expect(repo.verifyDonationAtomically).not.toHaveBeenCalled();
  });
});
