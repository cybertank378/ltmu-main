import { UnauthorizedRoleError } from "@/core/errors/AuthError";
import type { RecordAuditLogUseCase } from "@/modules/audit/application/usecases/RecordAuditLogUseCase";
import type { UserRole } from "@/modules/auth/domain/entities/UserEntity";
import type { PriorityProgramRepository } from "@/modules/program/domain/interfaces/PriorityProgramInterfaces";

export interface DeletePriorityProgramInput {
  readonly id: string;
  readonly actorId: string;
  readonly actorRole: UserRole;
}

const ALLOWED_ROLES: readonly UserRole[] = ["SUPER_ADMIN", "ADMIN_LTMNU"];

export class DeletePriorityProgramUseCase {
  private readonly programRepository: PriorityProgramRepository;
  private readonly recordAuditLogUseCase: RecordAuditLogUseCase;

  public constructor(
    programRepository: PriorityProgramRepository,
    recordAuditLogUseCase: RecordAuditLogUseCase,
  ) {
    this.programRepository = programRepository;
    this.recordAuditLogUseCase = recordAuditLogUseCase;
  }

  public async execute(input: DeletePriorityProgramInput): Promise<void> {
    if (!ALLOWED_ROLES.includes(input.actorRole)) {
      throw new UnauthorizedRoleError(
        "Hanya SUPER_ADMIN atau EDITOR yang dapat menghapus Program Prioritas.",
      );
    }

    const before = await this.programRepository.findById(input.id);
    if (!before) {
      return;
    }

    await this.programRepository.deleteById(input.id);

    await this.recordAuditLogUseCase.execute({
      actorId: input.actorId,
      actorRole: input.actorRole,
      entityType: "PriorityProgram",
      entityId: input.id,
      action: "DELETE",
      beforeSnapshot: before as unknown as Record<string, unknown>,
      afterSnapshot: null,
    });
  }
}
