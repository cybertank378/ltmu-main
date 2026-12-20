import { UnauthorizedRoleError } from "@/core/errors/AuthError";
import type { RecordAuditLogUseCase } from "@/modules/audit/application/usecases/RecordAuditLogUseCase";
import type { UserRole } from "@/modules/auth/domain/entities/UserEntity";
import type {
  OrganizationTimelineRecord,
  OrganizationTimelineRepository,
  UpsertOrganizationTimelineData,
} from "@/modules/organization/domain/interfaces/OrganizationTimelineInterfaces";

const ALLOWED_ROLES: ReadonlySet<UserRole> = new Set([
  "SUPER_ADMIN",
  "ADMIN_LTMNU",
]);

export interface UpsertOrganizationTimelineInput {
  readonly data: UpsertOrganizationTimelineData;
  readonly actorId: string;
  readonly actorRole: UserRole;
  readonly ipAddress?: string | null;
}

export class UpsertOrganizationTimelineUseCase {
  private readonly repository: OrganizationTimelineRepository;
  private readonly auditLogger: RecordAuditLogUseCase;

  public constructor(
    repository: OrganizationTimelineRepository,
    auditLogger: RecordAuditLogUseCase,
  ) {
    this.repository = repository;
    this.auditLogger = auditLogger;
  }

  public async execute(
    input: UpsertOrganizationTimelineInput,
  ): Promise<OrganizationTimelineRecord> {
    if (!ALLOWED_ROLES.has(input.actorRole)) {
      throw new UnauthorizedRoleError(
        "Hanya SUPER_ADMIN atau EDITOR yang dapat mengelola Timeline Organisasi.",
      );
    }

    const before = input.data.id
      ? await this.repository.findById(input.data.id)
      : null;

    const saved = await this.repository.upsert(input.data);

    await this.auditLogger.execute({
      actorId: input.actorId,
      actorRole: input.actorRole,
      entityType: "OrganizationTimeline",
      entityId: saved.id,
      action: before ? "UPDATE" : "CREATE",
      beforeSnapshot: before ? { ...before } : null,
      afterSnapshot: { ...saved },
      ipAddress: input.ipAddress ?? null,
    });

    return saved;
  }
}
