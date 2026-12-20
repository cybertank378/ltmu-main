export type CrowdfundingStatus = "DRAFT" | "ACTIVE" | "COMPLETED" | "CLOSED";
export type DonationRecordStatus = "PENDING" | "VERIFIED" | "REJECTED";

export interface CrowdfundingCampaignRecord {
  readonly id: string;
  readonly title: string;
  readonly slug: string;
  readonly category: string;
  readonly summary: string;
  readonly targetAmount: number;
  readonly collectedAmount: number;
  readonly startDate: Date;
  readonly endDate: Date;
  readonly coverImageUrl: string | null;
  readonly coverImageAlt: string | null;
  readonly status: CrowdfundingStatus;
  readonly updatedAt: Date;
}

export interface DonationRecord {
  readonly id: string;
  readonly crowdfundingCampaignId: string;
  readonly campaignTitle?: string;
  readonly donorName: string;
  readonly isAnonymous: boolean;
  readonly donorEmail: string | null;
  readonly donorPhone: string | null;
  readonly amount: number;
  readonly prayer: string | null;
  readonly paymentRef: string | null;
  readonly status: DonationRecordStatus;
  readonly verifiedById: string | null;
  readonly verifiedAt: Date | null;
  readonly financialTransactionId: string | null;
  readonly createdAt: Date;
}

export interface UpsertCampaignData {
  readonly id?: string;
  readonly title: string;
  readonly slug: string;
  readonly category: string;
  readonly summary: string;
  readonly targetAmount: number;
  readonly startDate: Date;
  readonly endDate: Date;
  readonly coverImageUrl?: string | null;
  readonly coverImageAlt?: string | null;
  readonly status: CrowdfundingStatus;
}

export interface CreateDonationData {
  readonly crowdfundingCampaignId: string;
  readonly donorName: string;
  readonly isAnonymous: boolean;
  readonly donorEmail?: string | null;
  readonly donorPhone?: string | null;
  readonly amount: number;
  readonly prayer?: string | null;
  readonly paymentRef?: string | null;
}

export interface VerifiedDonationAtomicResult {
  readonly donation: DonationRecord;
  readonly transactionId: string;
  readonly updatedCollectedAmount: number;
}

export interface CrowdfundingRepository {
  listCampaigns(
    onlyActive?: boolean,
  ): Promise<readonly CrowdfundingCampaignRecord[]>;
  findCampaignById(id: string): Promise<CrowdfundingCampaignRecord | null>;
  findCampaignBySlug(slug: string): Promise<CrowdfundingCampaignRecord | null>;
  upsertCampaign(data: UpsertCampaignData): Promise<CrowdfundingCampaignRecord>;
  listDonations(filter?: {
    readonly status?: DonationRecordStatus;
    readonly limit?: number;
  }): Promise<readonly DonationRecord[]>;
  findDonationById(id: string): Promise<DonationRecord | null>;
  createDonation(data: CreateDonationData): Promise<DonationRecord>;
  verifyDonationAtomically(params: {
    readonly donationId: string;
    readonly verifiedById: string;
    readonly verifiedAt: Date;
    readonly category: string;
    readonly description: string;
  }): Promise<VerifiedDonationAtomicResult>;
  rejectDonation(
    donationId: string,
    verifiedById: string,
  ): Promise<DonationRecord>;
}
