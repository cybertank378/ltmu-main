import type {
  CrowdfundingCampaignRecord,
  CrowdfundingRepository,
} from "@/modules/donation/domain/interfaces/DonationInterfaces";

export class ListActiveCampaignsUseCase {
  private readonly crowdfundingRepository: CrowdfundingRepository;

  public constructor(crowdfundingRepository: CrowdfundingRepository) {
    this.crowdfundingRepository = crowdfundingRepository;
  }

  public async execute(): Promise<readonly CrowdfundingCampaignRecord[]> {
    return this.crowdfundingRepository.listCampaigns(true);
  }
}
