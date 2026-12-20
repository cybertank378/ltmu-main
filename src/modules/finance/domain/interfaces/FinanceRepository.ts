import type {
  FinanceLedgerDTO,
  LedgerEntryType,
  WalletBalanceDTO,
  WalletType,
} from "@/modules/finance/domain/dto/FinanceDTO";

export interface CreateLedgerEntryData {
  readonly masjidId: string;
  readonly walletType: WalletType;
  readonly type: LedgerEntryType;
  readonly amount: number;
  readonly category: string;
  readonly description: string | null;
  readonly proofDocId: string | null;
  readonly qrisPaymentRef?: string | null;
  readonly recordedByUserId: string;
  readonly transactionDate: Date;
}

export interface FinanceRepository {
  createEntry(data: CreateLedgerEntryData): Promise<FinanceLedgerDTO>;
  findByQrisRef(qrisPaymentRef: string): Promise<FinanceLedgerDTO | null>;
  getWalletBalances(masjidId: string): Promise<readonly WalletBalanceDTO[]>;
  listEntriesByPeriod(
    masjidId: string,
    periodStart: Date,
    periodEnd: Date,
  ): Promise<readonly FinanceLedgerDTO[]>;
}
