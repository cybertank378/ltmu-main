import type {
  LedgerEntryType,
  WalletType,
} from "@/modules/finance/domain/dto/FinanceDTO";

export interface FinanceFilter {
  readonly masjidId: string;
  readonly walletType?: WalletType;
  readonly type?: LedgerEntryType;
  readonly periodStart?: Date;
  readonly periodEnd?: Date;
}
