export const WALLET_TYPES = [
  "OPERASIONAL",
  "PEMBANGUNAN",
  "YATIM",
  "SOSIAL",
] as const;

export type WalletType = (typeof WALLET_TYPES)[number];
export type LedgerEntryType = "IN" | "OUT";

export interface FinanceLedgerDTO {
  readonly id: string;
  readonly masjidId: string;
  readonly walletType: WalletType;
  readonly type: LedgerEntryType;
  readonly amount: number;
  readonly category: string;
  readonly description: string | null;
  readonly proofDocId: string | null;
  readonly qrisPaymentRef: string | null;
  readonly recordedByUserId: string;
  readonly transactionDate: string;
  readonly createdAt: string;
}

export interface WalletBalanceDTO {
  readonly walletType: WalletType;
  readonly totalIn: number;
  readonly totalOut: number;
  readonly balance: number;
}

export interface MasjidBalancesSummaryDTO {
  readonly masjidId: string;
  readonly wallets: readonly WalletBalanceDTO[];
  readonly grandTotalBalance: number;
}

export interface RecordTransactionInput {
  readonly masjidId: string;
  readonly walletType: WalletType;
  readonly type: LedgerEntryType;
  readonly amount: number;
  readonly category: string;
  readonly description?: string;
  readonly proofDocId?: string | null;
  readonly transactionDate: string;
}

export interface GenerateWeeklyReportInput {
  readonly masjidId: string;
  readonly periodStart: string;
  readonly periodEnd: string;
  readonly format: "json" | "csv" | "html";
}

export interface WeeklyReportDTO {
  readonly masjidId: string;
  readonly periodStart: string;
  readonly periodEnd: string;
  readonly totalIn: number;
  readonly totalOut: number;
  readonly netChange: number;
  readonly entries: readonly FinanceLedgerDTO[];
  readonly csvContent?: string;
  readonly printableHtml?: string;
}

export interface QrisWebhookInput {
  readonly rawBody: string;
  readonly signatureHeader: string | null;
  readonly masjidId: string;
  readonly walletType: WalletType;
  readonly qrisPaymentRef: string;
  readonly amount: number;
  readonly payerName?: string;
}
