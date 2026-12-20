import { UnauthorizedRoleError } from "@/core/errors/AuthError";
import type {
  AuditLogRecord,
  AuditLogRepository,
} from "@/modules/audit/domain/interfaces/AuditLogInterfaces";
import type { UserRole } from "@/modules/auth/domain/entities/UserEntity";

export interface RollbackEntityInput {
  readonly auditLogId: string;
  readonly actorId: string;
  readonly actorRole: UserRole;
  readonly ipAddress?: string | null;
}

export class RollbackEntityUseCase {
  private readonly auditLogRepository: AuditLogRepository;

  public constructor(auditLogRepository: AuditLogRepository) {
    this.auditLogRepository = auditLogRepository;
  }

  public async execute(input: RollbackEntityInput): Promise<AuditLogRecord> {
    if (input.actorRole !== "SUPER_ADMIN") {
      throw new UnauthorizedRoleError(
        "Hanya SUPER_ADMIN yang diizinkan melakukan rollback snapshot.",
      );
    }

    const targetLog = await this.auditLogRepository.findById(input.auditLogId);
    if (!targetLog) {
      throw new Error("Catatan audit log tidak ditemukan.");
    }

    const snapshotToRestore =
      targetLog.beforeSnapshot ?? targetLog.afterSnapshot;
    if (!snapshotToRestore) {
      throw new Error("Snapshot tidak tersedia untuk entitas ini.");
    }

    const restored = await this.auditLogRepository.restoreSnapshot(
      targetLog.entityType,
      targetLog.entityId,
      snapshotToRestore,
    );

    if (!restored) {
      throw new Error(
        `Rollback belum didukung untuk entitas ${targetLog.entityType}.`,
      );
    }

    return this.auditLogRepository.create({
      actorId: input.actorId,
      actorRole: input.actorRole,
      entityType: targetLog.entityType,
      entityId: targetLog.entityId,
      action: "ROLLBACK",
      beforeSnapshot: targetLog.afterSnapshot,
      afterSnapshot: snapshotToRestore,
      ipAddress: input.ipAddress ?? null,
    });
  }
}
