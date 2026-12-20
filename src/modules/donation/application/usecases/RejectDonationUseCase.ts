import { UnauthorizedRoleError } from "@/core/errors/AuthError";
import type { RecordAuditLogUseCase } from "@/modules/audit/application/usecases/RecordAuditLogUseCase";
import type { UserRole } from "@/modules/auth/domain/entities/UserEntity";
import { DonationDomainError } from "@/modules/donation/application/usecases/CreateDonationUseCase";
import type {
  CrowdfundingRepository,
  DonationRecord,
} from "@/modules/donation/domain/interfaces/DonationInterfaces";

export interface RejectDonationInput {
  readonly donationId: string;
  readonly actorId: string;
  readonly actorRole: UserRole;
}

const ALLOWED_ROLES: readonly UserRole[] = ["SUPER_ADMIN", "ADMIN_LTMNU"];

export class RejectDonationUseCase {
  private readonly crowdfundingRepository: CrowdfundingRepository;
  private readonly recordAuditLogUseCase: RecordAuditLogUseCase;

  public constructor(
    crowdfundingRepository: CrowdfundingRepository,
    recordAuditLogUseCase: RecordAuditLogUseCase,
  ) {
    this.crowdfundingRepository = crowdfundingRepository;
    this.recordAuditLogUseCase = recordAuditLogUseCase;
  }

  public async execute(input: RejectDonationInput): Promise<DonationRecord> {
    if (!ALLOWED_ROLES.includes(input.actorRole)) {
      throw new UnauthorizedRoleError(
        "Hanya SUPER_ADMIN atau ADMIN_LTMNU yang dapat menolak donasi.",
      );
    }

    const existing = await this.crowdfundingRepository.findDonationById(
      input.donationId,
    );
    if (!existing) {
      throw new DonationDomainError("Data donasi tidak ditemukan.");
    }

    if (existing.status !== "PENDING") {
      throw new DonationDomainError(
        `Donasi berstatus ${existing.status} tidak dapat ditolak.`,
      );
    }

    const rejected = await this.crowdfundingRepository.rejectDonation(
      existing.id,
      input.actorId,
    );

    await this.recordAuditLogUseCase.execute({
      actorId: input.actorId,
      actorRole: input.actorRole,
      entityType: "Donation",
      entityId: existing.id,
      action: "REJECT",
      beforeSnapshot: existing as unknown as Record<string, unknown>,
      afterSnapshot: rejected as unknown as Record<string, unknown>,
    });

    return rejected;
  }
}
