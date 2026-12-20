export type FinanceTransactionType = "INCOME" | "EXPENSE";

export interface FinancialTransactionRecord {
  readonly id: string;
  readonly type: FinanceTransactionType;
  readonly category: string;
  readonly amount: number;
  readonly description: string;
  readonly transactionDate: Date;
  readonly receiptUrl: string | null;
  readonly receiptAlt: string | null;
  readonly referenceNo: string | null;
  readonly recordedById: string;
  readonly createdAt: Date;
}

export interface CreateFinancialTransactionData {
  readonly type: FinanceTransactionType;
  readonly category: string;
  readonly amount: number;
  readonly description: string;
  readonly transactionDate: Date;
  readonly receiptUrl?: string | null;
  readonly receiptAlt?: string | null;
  readonly referenceNo?: string | null;
  readonly recordedById: string;
}

export interface FinancialSummaryKPI {
  readonly totalIncome: number;
  readonly totalExpense: number;
  readonly balance: number;
}

export interface FinanceRepository {
  listTransactions(
    limit?: number,
  ): Promise<readonly FinancialTransactionRecord[]>;
  findById(id: string): Promise<FinancialTransactionRecord | null>;
  create(
    data: CreateFinancialTransactionData,
  ): Promise<FinancialTransactionRecord>;
  deleteById(id: string): Promise<void>;
  getSummary(): Promise<FinancialSummaryKPI>;
}
