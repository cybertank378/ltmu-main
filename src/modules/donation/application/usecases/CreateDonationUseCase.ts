import { Money } from "@/core/utils/Money";
import type {
  CrowdfundingRepository,
  DonationRecord,
} from "@/modules/donation/domain/interfaces/DonationInterfaces";

export class DonationDomainError extends Error {
  public constructor(message: string) {
    super(message);
    this.name = "DonationDomainError";
  }
}

export interface CreateDonationInput {
  readonly campaignId: string;
  readonly donorName: string;
  readonly isAnonymous: boolean;
  readonly donorEmail?: string | null;
  readonly donorPhone?: string | null;
  readonly amount: number;
  readonly prayer?: string | null;
  readonly paymentRef?: string | null;
  readonly now?: Date;
}

export class CreateDonationUseCase {
  private readonly crowdfundingRepository: CrowdfundingRepository;

  public constructor(crowdfundingRepository: CrowdfundingRepository) {
    this.crowdfundingRepository = crowdfundingRepository;
  }

  public async execute(input: CreateDonationInput): Promise<DonationRecord> {
    const validatedMoney = Money.fromRupiah(input.amount);

    const campaign = await this.crowdfundingRepository.findCampaignById(
      input.campaignId,
    );
    if (!campaign) {
      throw new DonationDomainError("Kampanye crowdfunding tidak ditemukan.");
    }

    if (campaign.status !== "ACTIVE") {
      throw new DonationDomainError(
        "Kampanye crowdfunding ini tidak sedang aktif menerima donasi.",
      );
    }

    const currentDate = input.now ?? new Date();
    if (campaign.endDate.getTime() < currentDate.getTime()) {
      throw new DonationDomainError(
        "Periode penggalangan dana kampanye ini telah berakhir.",
      );
    }

    const resolvedDonorName = input.isAnonymous
      ? "Hamba Allah"
      : input.donorName.trim() || "Hamba Allah";

    return this.crowdfundingRepository.createDonation({
      crowdfundingCampaignId: campaign.id,
      donorName: resolvedDonorName,
      isAnonymous: input.isAnonymous,
      donorEmail: input.donorEmail ?? null,
      donorPhone: input.donorPhone ?? null,
      amount: validatedMoney.value,
      prayer: input.prayer?.trim() || null,
      paymentRef: input.paymentRef?.trim() || null,
    });
  }
}
