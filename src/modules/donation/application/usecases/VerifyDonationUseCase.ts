import { UnauthorizedRoleError } from "@/core/errors/AuthError";
import type { RecordAuditLogUseCase } from "@/modules/audit/application/usecases/RecordAuditLogUseCase";
import type { UserRole } from "@/modules/auth/domain/entities/UserEntity";
import { DonationDomainError } from "@/modules/donation/application/usecases/CreateDonationUseCase";
import type {
  CrowdfundingRepository,
  VerifiedDonationAtomicResult,
} from "@/modules/donation/domain/interfaces/DonationInterfaces";

export interface VerifyDonationInput {
  readonly donationId: string;
  readonly actorId: string;
  readonly actorRole: UserRole;
}

const ALLOWED_ROLES: readonly UserRole[] = ["SUPER_ADMIN", "ADMIN_LTMNU"];

export class VerifyDonationUseCase {
  private readonly crowdfundingRepository: CrowdfundingRepository;
  private readonly recordAuditLogUseCase: RecordAuditLogUseCase;

  public constructor(
    crowdfundingRepository: CrowdfundingRepository,
    recordAuditLogUseCase: RecordAuditLogUseCase,
  ) {
    this.crowdfundingRepository = crowdfundingRepository;
    this.recordAuditLogUseCase = recordAuditLogUseCase;
  }

  public async execute(
    input: VerifyDonationInput,
  ): Promise<VerifiedDonationAtomicResult> {
    if (!ALLOWED_ROLES.includes(input.actorRole)) {
      throw new UnauthorizedRoleError(
        "Hanya SUPER_ADMIN atau ADMIN_LTMNU yang dapat memverifikasi donasi.",
      );
    }

    const existing = await this.crowdfundingRepository.findDonationById(
      input.donationId,
    );
    if (!existing) {
      throw new DonationDomainError("Data donasi tidak ditemukan.");
    }

    if (existing.status === "VERIFIED") {
      throw new DonationDomainError(
        "Donasi ini sudah terverifikasi sebelumnya (mencegah pencatatan ganda).",
      );
    }

    if (existing.status !== "PENDING") {
      throw new DonationDomainError(
        `Donasi berstatus ${existing.status} tidak dapat diverifikasi.`,
      );
    }

    const verifiedAt = new Date();
    const campaignLabel =
      existing.campaignTitle ?? existing.crowdfundingCampaignId;
    const result = await this.crowdfundingRepository.verifyDonationAtomically({
      donationId: existing.id,
      verifiedById: input.actorId,
      verifiedAt,
      category: "Infaq Crowdfunding",
      description: `Donasi terverifikasi (${existing.donorName}) — ${campaignLabel}`,
    });

    await this.recordAuditLogUseCase.execute({
      actorId: input.actorId,
      actorRole: input.actorRole,
      entityType: "Donation",
      entityId: existing.id,
      action: "VERIFY",
      beforeSnapshot: existing as unknown as Record<string, unknown>,
      afterSnapshot: {
        donation: result.donation,
        transactionId: result.transactionId,
        updatedCollectedAmount: result.updatedCollectedAmount,
      },
    });

    return result;
  }
}
