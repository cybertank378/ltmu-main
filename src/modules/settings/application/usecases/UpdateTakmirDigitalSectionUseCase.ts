import { UnauthorizedRoleError } from "@/core/errors/AuthError";
import type { RecordAuditLogUseCase } from "@/modules/audit/application/usecases/RecordAuditLogUseCase";
import type { UserRole } from "@/modules/auth/domain/entities/UserEntity";
import type {
  TakmirDigitalSectionRecord,
  TakmirDigitalSectionRepository,
  UpdateTakmirDigitalSectionData,
} from "@/modules/settings/domain/interfaces/TakmirDigitalSectionInterfaces";

export interface UpdateTakmirDigitalSectionInput {
  readonly data: UpdateTakmirDigitalSectionData;
  readonly actorId: string;
  readonly actorRole: UserRole;
}

const ALLOWED_ROLES: readonly UserRole[] = ["SUPER_ADMIN", "ADMIN_LTMNU"];

export class UpdateTakmirDigitalSectionUseCase {
  private readonly takmirDigitalRepository: TakmirDigitalSectionRepository;
  private readonly recordAuditLogUseCase: RecordAuditLogUseCase;

  public constructor(
    takmirDigitalRepository: TakmirDigitalSectionRepository,
    recordAuditLogUseCase: RecordAuditLogUseCase,
  ) {
    this.takmirDigitalRepository = takmirDigitalRepository;
    this.recordAuditLogUseCase = recordAuditLogUseCase;
  }

  public async execute(
    input: UpdateTakmirDigitalSectionInput,
  ): Promise<TakmirDigitalSectionRecord> {
    if (!ALLOWED_ROLES.includes(input.actorRole)) {
      throw new UnauthorizedRoleError();
    }

    const before = await this.takmirDigitalRepository.getDefault();
    const saved = await this.takmirDigitalRepository.upsertDefault({
      ...input.data,
      updatedById: input.actorId,
    });

    await this.recordAuditLogUseCase.execute({
      actorId: input.actorId,
      actorRole: input.actorRole,
      entityType: "TakmirDigitalSection",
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
