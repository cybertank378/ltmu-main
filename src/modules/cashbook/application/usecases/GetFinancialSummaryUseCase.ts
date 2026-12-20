import type {
  FinanceRepository,
  FinancialSummaryKPI,
  FinancialTransactionRecord,
} from "@/modules/cashbook/domain/interfaces/CashbookInterfaces";

export interface FinancialDashboardData {
  readonly summary: FinancialSummaryKPI;
  readonly transactions: readonly FinancialTransactionRecord[];
}

export class GetFinancialSummaryUseCase {
  private readonly financeRepository: FinanceRepository;

  public constructor(financeRepository: FinanceRepository) {
    this.financeRepository = financeRepository;
  }

  public async execute(limit = 100): Promise<FinancialDashboardData> {
    const [summary, transactions] = await Promise.all([
      this.financeRepository.getSummary(),
      this.financeRepository.listTransactions(limit),
    ]);

    return { summary, transactions };
  }
}
