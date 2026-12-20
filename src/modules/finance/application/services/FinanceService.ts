import type { Result, ResultError } from "@/core/base/Result";
import type {
  GenerateWeeklyReportCommand,
  GenerateWeeklyReportUseCase,
} from "@/modules/finance/application/usecases/GenerateWeeklyReportUseCase";
import type {
  GetWalletBalanceCommand,
  GetWalletBalanceUseCase,
} from "@/modules/finance/application/usecases/GetWalletBalanceUseCase";
import type {
  ProcessQrisWebhookUseCase,
  QrisWebhookResultDTO,
} from "@/modules/finance/application/usecases/ProcessQrisWebhookUseCase";
import type {
  RecordTransactionCommand,
  RecordTransactionUseCase,
} from "@/modules/finance/application/usecases/RecordTransactionUseCase";
import type {
  FinanceLedgerDTO,
  MasjidBalancesSummaryDTO,
  QrisWebhookInput,
  WeeklyReportDTO,
} from "@/modules/finance/domain/dto/FinanceDTO";

export class FinanceService {
  private readonly recordUseCase: RecordTransactionUseCase;
  private readonly balanceUseCase: GetWalletBalanceUseCase;
  private readonly reportUseCase: GenerateWeeklyReportUseCase;
  private readonly qrisWebhookUseCase: ProcessQrisWebhookUseCase;

  public constructor(deps: {
    recordUseCase: RecordTransactionUseCase;
    balanceUseCase: GetWalletBalanceUseCase;
    reportUseCase: GenerateWeeklyReportUseCase;
    qrisWebhookUseCase: ProcessQrisWebhookUseCase;
  }) {
    this.recordUseCase = deps.recordUseCase;
    this.balanceUseCase = deps.balanceUseCase;
    this.reportUseCase = deps.reportUseCase;
    this.qrisWebhookUseCase = deps.qrisWebhookUseCase;
  }

  public record(
    cmd: RecordTransactionCommand,
  ): Promise<Result<FinanceLedgerDTO, ResultError>> {
    return this.recordUseCase.execute(cmd);
  }

  public getBalances(
    cmd: GetWalletBalanceCommand,
  ): Promise<Result<MasjidBalancesSummaryDTO, ResultError>> {
    return this.balanceUseCase.execute(cmd);
  }

  public generateReport(
    cmd: GenerateWeeklyReportCommand,
  ): Promise<Result<WeeklyReportDTO, ResultError>> {
    return this.reportUseCase.execute(cmd);
  }

  public processQrisWebhook(
    input: QrisWebhookInput,
  ): Promise<Result<QrisWebhookResultDTO, ResultError>> {
    return this.qrisWebhookUseCase.execute(input);
  }
}
