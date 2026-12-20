import type {
  FinancialSummaryKPI,
  FinancialTransactionRecord,
} from "@/modules/cashbook/domain/interfaces/CashbookInterfaces";
import { CashbookHeroView } from "@/sections/cashbook/molecules/CashbookHeroView";
import { FinanceManager } from "@/sections/cashbook/organisms/FinanceManager";
import { MultiWalletFinancePanel } from "@/sections/cashbook/organisms/MultiWalletFinancePanel";

interface CashbookSectionProps {
  readonly summary: FinancialSummaryKPI;
  readonly transactions: readonly FinancialTransactionRecord[];
}

export function CashbookSection({
  summary,
  transactions,
}: CashbookSectionProps) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold tracking-tight text-slate-950">
          Manajemen Kas &amp; Transparansi Keuangan Masjid
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Catat transaksi pemasukan/pengeluaran beserta bukti struk WebP. Setiap
          perubahan langsung merevalidasi halaman /program/keuangan.
        </p>
      </div>
      <CashbookHeroView
        totalIncome={summary.totalIncome}
        totalExpense={summary.totalExpense}
        balance={summary.balance}
      />
      <FinanceManager summary={summary} transactions={transactions} />
      <MultiWalletFinancePanel />
    </div>
  );
}
