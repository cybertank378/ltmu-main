import { UnauthorizedRoleError } from "@/core/errors/AuthError";
import type { RecordAuditLogUseCase } from "@/modules/audit/application/usecases/RecordAuditLogUseCase";
import type { UserRole } from "@/modules/auth/domain/entities/UserEntity";
import type {
  ActivityScheduleRecord,
  ActivityScheduleRepository,
  UpsertActivityScheduleData,
} from "@/modules/program/domain/interfaces/ActivityScheduleInterfaces";

export interface UpsertActivityScheduleInput {
  readonly data: UpsertActivityScheduleData;
  readonly actorId: string;
  readonly actorRole: UserRole;
}

const ALLOWED_ROLES: readonly UserRole[] = ["SUPER_ADMIN", "ADMIN_LTMNU"];

export class UpsertActivityScheduleUseCase {
  private readonly scheduleRepository: ActivityScheduleRepository;
  private readonly recordAuditLogUseCase: RecordAuditLogUseCase;

  public constructor(
    scheduleRepository: ActivityScheduleRepository,
    recordAuditLogUseCase: RecordAuditLogUseCase,
  ) {
    this.scheduleRepository = scheduleRepository;
    this.recordAuditLogUseCase = recordAuditLogUseCase;
  }

  public async execute(
    input: UpsertActivityScheduleInput,
  ): Promise<ActivityScheduleRecord> {
    if (!ALLOWED_ROLES.includes(input.actorRole)) {
      throw new UnauthorizedRoleError(
        "Hanya SUPER_ADMIN atau EDITOR yang dapat mengelola Agenda Kegiatan.",
      );
    }

    const before = input.data.id
      ? await this.scheduleRepository.findById(input.data.id)
      : null;

    const saved = await this.scheduleRepository.upsert(input.data);

    await this.recordAuditLogUseCase.execute({
      actorId: input.actorId,
      actorRole: input.actorRole,
      entityType: "ActivitySchedule",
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
