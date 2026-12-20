import { UnauthorizedRoleError } from "@/core/errors/AuthError";
import type { RecordAuditLogUseCase } from "@/modules/audit/application/usecases/RecordAuditLogUseCase";
import type { UserRole } from "@/modules/auth/domain/entities/UserEntity";
import type {
  SiteSettingRecord,
  SiteSettingRepository,
  UpdateSiteSettingData,
} from "@/modules/settings/domain/interfaces/SiteSettingInterfaces";

export interface UpdateSiteSettingInput {
  readonly data: UpdateSiteSettingData;
  readonly actorId: string;
  readonly actorRole: UserRole;
}

export class UpdateSiteSettingUseCase {
  private readonly siteSettingRepository: SiteSettingRepository;
  private readonly recordAuditLogUseCase: RecordAuditLogUseCase;

  public constructor(
    siteSettingRepository: SiteSettingRepository,
    recordAuditLogUseCase: RecordAuditLogUseCase,
  ) {
    this.siteSettingRepository = siteSettingRepository;
    this.recordAuditLogUseCase = recordAuditLogUseCase;
  }

  public async execute(
    input: UpdateSiteSettingInput,
  ): Promise<SiteSettingRecord> {
    if (input.actorRole !== "SUPER_ADMIN") {
      throw new UnauthorizedRoleError(
        "Hanya SUPER_ADMIN yang diizinkan mengubah Pengaturan Global.",
      );
    }

    const before = await this.siteSettingRepository.getDefault();
    const saved = await this.siteSettingRepository.upsertDefault({
      ...input.data,
      updatedById: input.actorId,
    });

    await this.recordAuditLogUseCase.execute({
      actorId: input.actorId,
      actorRole: input.actorRole,
      entityType: "SiteSetting",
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
