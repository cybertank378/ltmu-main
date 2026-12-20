import { UnauthorizedRoleError } from "@/core/errors/AuthError";
import type { RecordAuditLogUseCase } from "@/modules/audit/application/usecases/RecordAuditLogUseCase";
import type { UserRole } from "@/modules/auth/domain/entities/UserEntity";
import type {
  OrganizationProfileRecord,
  OrganizationProfileRepository,
  UpdateOrganizationProfileData,
} from "@/modules/organization/domain/interfaces/OrganizationProfileInterfaces";

export interface UpdateOrgProfileInput {
  readonly data: UpdateOrganizationProfileData;
  readonly actorId: string;
  readonly actorRole: UserRole;
}

const ALLOWED_ROLES: readonly UserRole[] = ["SUPER_ADMIN", "ADMIN_LTMNU"];

export class UpdateOrgProfileUseCase {
  private readonly organizationProfileRepository: OrganizationProfileRepository;
  private readonly recordAuditLogUseCase: RecordAuditLogUseCase;

  public constructor(
    organizationProfileRepository: OrganizationProfileRepository,
    recordAuditLogUseCase: RecordAuditLogUseCase,
  ) {
    this.organizationProfileRepository = organizationProfileRepository;
    this.recordAuditLogUseCase = recordAuditLogUseCase;
  }

  public async execute(
    input: UpdateOrgProfileInput,
  ): Promise<OrganizationProfileRecord> {
    if (!ALLOWED_ROLES.includes(input.actorRole)) {
      throw new UnauthorizedRoleError(
        "Hanya SUPER_ADMIN atau EDITOR yang dapat mengubah Profil Lembaga.",
      );
    }

    const before = await this.organizationProfileRepository.getDefault();
    const saved = await this.organizationProfileRepository.upsertDefault(
      input.data,
    );

    await this.recordAuditLogUseCase.execute({
      actorId: input.actorId,
      actorRole: input.actorRole,
      entityType: "OrganizationProfile",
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
