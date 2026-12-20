import { UnauthorizedRoleError } from "@/core/errors/AuthError";
import { Money } from "@/core/utils/Money";
import type { RecordAuditLogUseCase } from "@/modules/audit/application/usecases/RecordAuditLogUseCase";
import type { UserRole } from "@/modules/auth/domain/entities/UserEntity";
import type {
  CrowdfundingCampaignRecord,
  CrowdfundingRepository,
  CrowdfundingStatus,
} from "@/modules/donation/domain/interfaces/DonationInterfaces";
import { slugifyProgramTitle } from "@/modules/program/application/usecases/UpsertPriorityProgramUseCase";

export interface UpsertCampaignInput {
  readonly id?: string;
  readonly title: string;
  readonly slug?: string;
  readonly category: string;
  readonly summary: string;
  readonly targetAmount: number;
  readonly startDate: Date;
  readonly endDate: Date;
  readonly coverImageUrl?: string | null;
  readonly coverImageAlt?: string | null;
  readonly status: CrowdfundingStatus;
  readonly actorId: string;
  readonly actorRole: UserRole;
}

const ALLOWED_ROLES: readonly UserRole[] = ["SUPER_ADMIN", "ADMIN_LTMNU"];

export class UpsertCampaignUseCase {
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
    input: UpsertCampaignInput,
  ): Promise<CrowdfundingCampaignRecord> {
    if (!ALLOWED_ROLES.includes(input.actorRole)) {
      throw new UnauthorizedRoleError(
        "Hanya SUPER_ADMIN atau EDITOR yang dapat mengelola Kampanye Crowdfunding.",
      );
    }

    const validatedTarget = Money.fromRupiah(input.targetAmount);
    const baseSlug = slugifyProgramTitle(input.slug || input.title);
    const before = input.id
      ? await this.crowdfundingRepository.findCampaignById(input.id)
      : null;

    let resolvedSlug = baseSlug || `kampanye-${Date.now().toString(36)}`;
    const existingBySlug =
      await this.crowdfundingRepository.findCampaignBySlug(resolvedSlug);
    if (existingBySlug && existingBySlug.id !== input.id) {
      resolvedSlug = `${resolvedSlug}-${Date.now().toString(36).slice(-4)}`;
    }

    const saved = await this.crowdfundingRepository.upsertCampaign({
      id: input.id,
      title: input.title.trim(),
      slug: resolvedSlug,
      category: input.category.trim(),
      summary: input.summary.trim(),
      targetAmount: validatedTarget.value,
      startDate: input.startDate,
      endDate: input.endDate,
      coverImageUrl: input.coverImageUrl ?? null,
      coverImageAlt: input.coverImageAlt ?? null,
      status: input.status,
    });

    await this.recordAuditLogUseCase.execute({
      actorId: input.actorId,
      actorRole: input.actorRole,
      entityType: "CrowdfundingCampaign",
      entityId: saved.id,
      action: before ? "UPDATE" : "CREATE",
      beforeSnapshot: before
        ? (before as unknown as Record<string, unknown>)
        : null,
      afterSnapshot: saved as unknown as Record<string, unknown>,
    });

    return saved;
  }
}
