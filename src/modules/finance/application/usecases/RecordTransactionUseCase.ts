import { BaseUseCase } from "@/core/base/BaseUseCase";
import { Result, type ResultError } from "@/core/base/Result";
import type {
  FinanceLedgerDTO,
  RecordTransactionInput,
} from "@/modules/finance/domain/dto/FinanceDTO";
import type { FinanceRepository } from "@/modules/finance/domain/interfaces/FinanceRepository";
import type { AuditLoggerPort } from "@/security/auditLogger";
import type { AuthenticatedActor } from "@/security/Permissions";
import { validateAuthorization } from "@/security/validateAuthorization";

export interface RecordTransactionCommand {
  readonly actor: AuthenticatedActor | null;
  readonly payload: RecordTransactionInput;
}

export class RecordTransactionUseCase extends BaseUseCase<
  RecordTransactionCommand,
  FinanceLedgerDTO
> {
  private readonly repository: FinanceRepository;
  private readonly auditLogger: AuditLoggerPort;

  public constructor(
    repository: FinanceRepository,
    auditLogger: AuditLoggerPort,
  ) {
    super();
    this.repository = repository;
    this.auditLogger = auditLogger;
  }

  public async execute(
    input: RecordTransactionCommand,
  ): Promise<Result<FinanceLedgerDTO, ResultError>> {
    const auth = validateAuthorization(input.actor, "finance:record", {
      targetMasjidId: input.payload.masjidId,
    });
    if (auth.isFailure || !input.actor) {
      return Result.fail(
        auth.isFailure
          ? auth.getError()
          : { code: "UNAUTHORIZED", statusCode: 401, message: "Unauthorized." },
      );
    }

    if (!Number.isFinite(input.payload.amount) || input.payload.amount <= 0) {
      return Result.fail({
        code: "VALIDATION_ERROR",
        statusCode: 422,
        message: "Nominal transaksi harus lebih besar dari 0.",
      });
    }

    const txDate = new Date(input.payload.transactionDate);
    if (Number.isNaN(txDate.getTime())) {
      return Result.fail({
        code: "VALIDATION_ERROR",
        statusCode: 422,
        message: "Tanggal transaksi tidak valid.",
      });
    }

    const created = await this.repository.createEntry({
      masjidId: input.payload.masjidId,
      walletType: input.payload.walletType,
      type: input.payload.type,
      amount: input.payload.amount,
      category: input.payload.category.trim(),
      description: input.payload.description?.trim() ?? null,
      proofDocId: input.payload.proofDocId ?? null,
      recordedByUserId: input.actor.userId,
      transactionDate: txDate,
    });

    await this.auditLogger.record({
      actorUserId: input.actor.userId,
      masjidId: created.masjidId,
      action: "FINANCE_LEDGER_RECORDED",
      resource: "FinanceLedger",
      resourceId: created.id,
      ipAddress: input.actor.ipAddress,
      metadata: {
        walletType: created.walletType,
        type: created.type,
        amount: created.amount,
        category: created.category,
        proofDocId: created.proofDocId,
      },
    });

    return Result.ok(created);
  }
}
