import { UnauthorizedRoleError } from "@/core/errors/AuthError";
import type { RecordAuditLogUseCase } from "@/modules/audit/application/usecases/RecordAuditLogUseCase";
import type { UserRole } from "@/modules/auth/domain/entities/UserEntity";
import type { OrganizationTimelineRepository } from "@/modules/organization/domain/interfaces/OrganizationTimelineInterfaces";

const ALLOWED_ROLES: ReadonlySet<UserRole> = new Set([
  "SUPER_ADMIN",
  "ADMIN_LTMNU",
]);

export interface DeleteOrganizationTimelineInput {
  readonly id: string;
  readonly actorId: string;
  readonly actorRole: UserRole;
  readonly ipAddress?: string | null;
}

export class DeleteOrganizationTimelineUseCase {
  private readonly repository: OrganizationTimelineRepository;
  private readonly auditLogger: RecordAuditLogUseCase;

  public constructor(
    repository: OrganizationTimelineRepository,
    auditLogger: RecordAuditLogUseCase,
  ) {
    this.repository = repository;
    this.auditLogger = auditLogger;
  }

  public async execute(input: DeleteOrganizationTimelineInput): Promise<void> {
    if (!ALLOWED_ROLES.has(input.actorRole)) {
      throw new UnauthorizedRoleError(
        "Hanya SUPER_ADMIN atau EDITOR yang dapat menghapus Timeline Organisasi.",
      );
    }

    const before = await this.repository.findById(input.id);
    await this.repository.deleteById(input.id);

    await this.auditLogger.execute({
      actorId: input.actorId,
      actorRole: input.actorRole,
      entityType: "OrganizationTimeline",
      entityId: input.id,
      action: "DELETE",
      beforeSnapshot: before ? { ...before } : null,
      afterSnapshot: null,
      ipAddress: input.ipAddress ?? null,
    });
  }
}
