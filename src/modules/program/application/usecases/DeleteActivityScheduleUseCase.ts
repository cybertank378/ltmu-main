import { UnauthorizedRoleError } from "@/core/errors/AuthError";
import type { RecordAuditLogUseCase } from "@/modules/audit/application/usecases/RecordAuditLogUseCase";
import type { UserRole } from "@/modules/auth/domain/entities/UserEntity";
import type { ActivityScheduleRepository } from "@/modules/program/domain/interfaces/ActivityScheduleInterfaces";

export interface DeleteActivityScheduleInput {
  readonly id: string;
  readonly actorId: string;
  readonly actorRole: UserRole;
}

const ALLOWED_ROLES: readonly UserRole[] = ["SUPER_ADMIN", "ADMIN_LTMNU"];

export class DeleteActivityScheduleUseCase {
  private readonly scheduleRepository: ActivityScheduleRepository;
  private readonly recordAuditLogUseCase: RecordAuditLogUseCase;

  public constructor(
    scheduleRepository: ActivityScheduleRepository,
    recordAuditLogUseCase: RecordAuditLogUseCase,
  ) {
    this.scheduleRepository = scheduleRepository;
    this.recordAuditLogUseCase = recordAuditLogUseCase;
  }

  public async execute(input: DeleteActivityScheduleInput): Promise<void> {
    if (!ALLOWED_ROLES.includes(input.actorRole)) {
      throw new UnauthorizedRoleError(
        "Hanya SUPER_ADMIN atau EDITOR yang dapat menghapus Agenda Kegiatan.",
      );
    }

    const before = await this.scheduleRepository.findById(input.id);
    if (!before) {
      return;
    }

    await this.scheduleRepository.deleteById(input.id);

    await this.recordAuditLogUseCase.execute({
      actorId: input.actorId,
      actorRole: input.actorRole,
      entityType: "ActivitySchedule",
      entityId: input.id,
      action: "DELETE",
      beforeSnapshot: before as unknown as Record<string, unknown>,
      afterSnapshot: null,
    });
  }
}
