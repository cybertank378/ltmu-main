import { CashbookHeroCard } from "@/sections/cashbook/atoms/CashbookHeroCard";

interface CashbookHeroViewProps {
  readonly totalIncome: number;
  readonly totalExpense: number;
  readonly balance: number;
}

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function CashbookHeroView({
  totalIncome,
  totalExpense,
  balance,
}: CashbookHeroViewProps) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <CashbookHeroCard
        label="Total Pemasukan"
        value={formatRupiah(totalIncome)}
      />
      <CashbookHeroCard
        label="Total Pengeluaran"
        value={formatRupiah(totalExpense)}
      />
      <CashbookHeroCard label="Saldo Kas" value={formatRupiah(balance)} />
    </div>
  );
}
