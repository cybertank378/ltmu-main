import { UnauthorizedRoleError } from "@/core/errors/AuthError";
import type { RecordAuditLogUseCase } from "@/modules/audit/application/usecases/RecordAuditLogUseCase";
import type { UserRole } from "@/modules/auth/domain/entities/UserEntity";
import type { FinanceRepository } from "@/modules/cashbook/domain/interfaces/CashbookInterfaces";

export interface DeleteTransactionInput {
  readonly id: string;
  readonly actorId: string;
  readonly actorRole: UserRole;
}

const ALLOWED_ROLES: readonly UserRole[] = ["SUPER_ADMIN", "ADMIN_LTMNU"];

export class DeleteTransactionUseCase {
  private readonly financeRepository: FinanceRepository;
  private readonly recordAuditLogUseCase: RecordAuditLogUseCase;

  public constructor(
    financeRepository: FinanceRepository,
    recordAuditLogUseCase: RecordAuditLogUseCase,
  ) {
    this.financeRepository = financeRepository;
    this.recordAuditLogUseCase = recordAuditLogUseCase;
  }

  public async execute(input: DeleteTransactionInput): Promise<void> {
    if (!ALLOWED_ROLES.includes(input.actorRole)) {
      throw new UnauthorizedRoleError(
        "Hanya SUPER_ADMIN atau ADMIN_LTMNU yang diizinkan menghapus transaksi kas.",
      );
    }

    const before = await this.financeRepository.findById(input.id);
    if (!before) {
      return;
    }

    await this.financeRepository.deleteById(input.id);

    await this.recordAuditLogUseCase.execute({
      actorId: input.actorId,
      actorRole: input.actorRole,
      entityType: "FinancialTransaction",
      entityId: input.id,
      action: "DELETE",
      beforeSnapshot: before as unknown as Record<string, unknown>,
      afterSnapshot: null,
    });
  }
}
