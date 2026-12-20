import { UnauthorizedRoleError } from "@/core/errors/AuthError";
import { Money } from "@/core/utils/Money";
import type { RecordAuditLogUseCase } from "@/modules/audit/application/usecases/RecordAuditLogUseCase";
import type { UserRole } from "@/modules/auth/domain/entities/UserEntity";
import type {
  FinanceRepository,
  FinanceTransactionType,
  FinancialTransactionRecord,
} from "@/modules/cashbook/domain/interfaces/CashbookInterfaces";

export interface RecordTransactionInput {
  readonly type: FinanceTransactionType;
  readonly category: string;
  readonly amount: number;
  readonly description: string;
  readonly transactionDate: Date;
  readonly receiptUrl?: string | null;
  readonly receiptAlt?: string | null;
  readonly referenceNo?: string | null;
  readonly actorId: string;
  readonly actorRole: UserRole;
}

const ALLOWED_ROLES: readonly UserRole[] = ["SUPER_ADMIN", "ADMIN_LTMNU"];

export class RecordTransactionUseCase {
  private readonly financeRepository: FinanceRepository;
  private readonly recordAuditLogUseCase: RecordAuditLogUseCase;

  public constructor(
    financeRepository: FinanceRepository,
    recordAuditLogUseCase: RecordAuditLogUseCase,
  ) {
    this.financeRepository = financeRepository;
    this.recordAuditLogUseCase = recordAuditLogUseCase;
  }

  public async execute(
    input: RecordTransactionInput,
  ): Promise<FinancialTransactionRecord> {
    if (!ALLOWED_ROLES.includes(input.actorRole)) {
      throw new UnauthorizedRoleError(
        "Hanya SUPER_ADMIN atau ADMIN_LTMNU yang diizinkan mencatat transaksi kas.",
      );
    }

    const validatedMoney = Money.fromRupiah(input.amount);

    const saved = await this.financeRepository.create({
      type: input.type,
      category: input.category.trim(),
      amount: validatedMoney.value,
      description: input.description.trim(),
      transactionDate: input.transactionDate,
      receiptUrl: input.receiptUrl ?? null,
      receiptAlt: input.receiptAlt ?? null,
      referenceNo: input.referenceNo ?? null,
      recordedById: input.actorId,
    });

    await this.recordAuditLogUseCase.execute({
      actorId: input.actorId,
      actorRole: input.actorRole,
      entityType: "FinancialTransaction",
      entityId: saved.id,
      action: "CREATE",
      beforeSnapshot: null,
      afterSnapshot: saved as unknown as Record<string, unknown>,
    });

    return saved;
  }
}
