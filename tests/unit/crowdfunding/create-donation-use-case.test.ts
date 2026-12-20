import { describe, expect, it, vi } from "vitest";
import { InvalidMoneyError } from "../../../src/core/utils/Money";
import {
  CreateDonationUseCase,
  DonationDomainError,
} from "../../../src/modules/donation/application/usecases/CreateDonationUseCase";
import type {
  CrowdfundingCampaignRecord,
  CrowdfundingRepository,
  DonationRecord,
} from "../../../src/modules/donation/domain/interfaces/DonationInterfaces";

function createMockRepo(): CrowdfundingRepository {
  return {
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
}

const activeCampaign: CrowdfundingCampaignRecord = {
  id: "camp-1",
  title: "Pengadaan Karpet Masjid Pelosok",
  slug: "pengadaan-karpet-masjid-pelosok",
  category: "Sarana Ibadah",
  summary:
    "Pengadaan karpet dan sound system untuk 5 masjid di Kota Tangerang.",
  targetAmount: 25_000_000,
  collectedAmount: 5_000_000,
  startDate: new Date("2026-01-01T00:00:00.000Z"),
  endDate: new Date("2026-12-31T23:59:59.000Z"),
  coverImageUrl: null,
  coverImageAlt: null,
  status: "ACTIVE",
  updatedAt: new Date("2026-01-01T00:00:00.000Z"),
};

describe("CreateDonationUseCase", () => {
  it("should automatically set donorName to 'Hamba Allah' when isAnonymous is true", async () => {
    // Arrange
    const repo = createMockRepo();
    vi.mocked(repo.findCampaignById).mockResolvedValue(activeCampaign);
    const createdDonation: DonationRecord = {
      id: "don-1",
      crowdfundingCampaignId: "camp-1",
      donorName: "Hamba Allah",
      isAnonymous: true,
      donorEmail: null,
      donorPhone: null,
      amount: 100_000,
      prayer: "Semoga berkah",
      paymentRef: null,
      status: "PENDING",
      verifiedById: null,
      verifiedAt: null,
      financialTransactionId: null,
      createdAt: new Date("2026-06-01T00:00:00.000Z"),
    };
    vi.mocked(repo.createDonation).mockResolvedValue(createdDonation);
    const useCase = new CreateDonationUseCase(repo);

    // Act
    const result = await useCase.execute({
      campaignId: "camp-1",
      donorName: "Nama Asli Disembunyikan",
      isAnonymous: true,
      amount: 100_000,
      prayer: "Semoga berkah",
      now: new Date("2026-06-01T00:00:00.000Z"),
    });

    // Assert
    expect(repo.createDonation).toHaveBeenCalledWith(
      expect.objectContaining({
        donorName: "Hamba Allah",
        isAnonymous: true,
        amount: 100_000,
      }),
    );
    expect(result.donorName).toBe("Hamba Allah");
    expect(result.status).toBe("PENDING");
  });

  it("should reject donations with amount <= 0", async () => {
    // Arrange
    const repo = createMockRepo();
    const useCase = new CreateDonationUseCase(repo);

    // Act & Assert
    await expect(
      useCase.execute({
        campaignId: "camp-1",
        donorName: "Donatur",
        isAnonymous: false,
        amount: 0,
      }),
    ).rejects.toThrow(InvalidMoneyError);
    expect(repo.createDonation).not.toHaveBeenCalled();
  });

  it("should reject donations for non-ACTIVE campaigns", async () => {
    // Arrange
    const repo = createMockRepo();
    vi.mocked(repo.findCampaignById).mockResolvedValue({
      ...activeCampaign,
      status: "CLOSED",
    });
    const useCase = new CreateDonationUseCase(repo);

    // Act & Assert
    await expect(
      useCase.execute({
        campaignId: "camp-1",
        donorName: "Donatur",
        isAnonymous: false,
        amount: 50_000,
        now: new Date("2026-06-01T00:00:00.000Z"),
      }),
    ).rejects.toThrow(DonationDomainError);
    expect(repo.createDonation).not.toHaveBeenCalled();
  });
});
