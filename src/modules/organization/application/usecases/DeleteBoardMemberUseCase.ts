import { UnauthorizedRoleError } from "@/core/errors/AuthError";
import type { RecordAuditLogUseCase } from "@/modules/audit/application/usecases/RecordAuditLogUseCase";
import type { UserRole } from "@/modules/auth/domain/entities/UserEntity";
import type { BoardMemberRepository } from "@/modules/organization/domain/interfaces/BoardMemberInterfaces";

export interface DeleteBoardMemberInput {
  readonly id: string;
  readonly actorId: string;
  readonly actorRole: UserRole;
}

const ALLOWED_ROLES: readonly UserRole[] = ["SUPER_ADMIN", "ADMIN_LTMNU"];

export class DeleteBoardMemberUseCase {
  private readonly boardMemberRepository: BoardMemberRepository;
  private readonly recordAuditLogUseCase: RecordAuditLogUseCase;

  public constructor(
    boardMemberRepository: BoardMemberRepository,
    recordAuditLogUseCase: RecordAuditLogUseCase,
  ) {
    this.boardMemberRepository = boardMemberRepository;
    this.recordAuditLogUseCase = recordAuditLogUseCase;
  }

  public async execute(input: DeleteBoardMemberInput): Promise<void> {
    if (!ALLOWED_ROLES.includes(input.actorRole)) {
      throw new UnauthorizedRoleError(
        "Hanya SUPER_ADMIN atau EDITOR yang dapat menghapus Pengurus.",
      );
    }

    const before = await this.boardMemberRepository.findById(input.id);
    if (!before) {
      return;
    }

    await this.boardMemberRepository.deleteById(input.id);

    await this.recordAuditLogUseCase.execute({
      actorId: input.actorId,
      actorRole: input.actorRole,
      entityType: "BoardMember",
      entityId: input.id,
      action: "DELETE",
      beforeSnapshot: before as unknown as Record<string, unknown>,
      afterSnapshot: null,
    });
  }
}
