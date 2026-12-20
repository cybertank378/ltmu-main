import { UnauthorizedRoleError } from "@/core/errors/AuthError";
import type { RecordAuditLogUseCase } from "@/modules/audit/application/usecases/RecordAuditLogUseCase";
import type { UserRole } from "@/modules/auth/domain/entities/UserEntity";
import type {
  BoardMemberRecord,
  BoardMemberRepository,
  UpsertBoardMemberData,
} from "@/modules/organization/domain/interfaces/BoardMemberInterfaces";

export interface UpsertBoardMemberInput {
  readonly data: UpsertBoardMemberData;
  readonly actorId: string;
  readonly actorRole: UserRole;
}

const ALLOWED_ROLES: readonly UserRole[] = ["SUPER_ADMIN", "ADMIN_LTMNU"];

export class UpsertBoardMemberUseCase {
  private readonly boardMemberRepository: BoardMemberRepository;
  private readonly recordAuditLogUseCase: RecordAuditLogUseCase;

  public constructor(
    boardMemberRepository: BoardMemberRepository,
    recordAuditLogUseCase: RecordAuditLogUseCase,
  ) {
    this.boardMemberRepository = boardMemberRepository;
    this.recordAuditLogUseCase = recordAuditLogUseCase;
  }

  public async execute(
    input: UpsertBoardMemberInput,
  ): Promise<BoardMemberRecord> {
    if (!ALLOWED_ROLES.includes(input.actorRole)) {
      throw new UnauthorizedRoleError(
        "Hanya SUPER_ADMIN atau EDITOR yang dapat mengelola Pengurus.",
      );
    }

    const before = input.data.id
      ? await this.boardMemberRepository.findById(input.data.id)
      : null;
    const saved = await this.boardMemberRepository.upsert(input.data);

    await this.recordAuditLogUseCase.execute({
      actorId: input.actorId,
      actorRole: input.actorRole,
      entityType: "BoardMember",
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
