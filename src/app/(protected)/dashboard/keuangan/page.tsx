import { getCmsContainer } from "@/core/di/container";
import { FinanceManager } from "@/sections/cashbook/organisms/FinanceManager";
import { MultiWalletFinancePanel } from "@/sections/cashbook/organisms/MultiWalletFinancePanel";
import { requireAdminSession } from "@/security/adminSession";

export default async function DashboardKeuanganPage() {
  await requireAdminSession(["SUPER_ADMIN", "ADMIN_LTMNU"]);
  const { getFinancialSummaryUseCase } = getCmsContainer();
  const data = await getFinancialSummaryUseCase.execute(100);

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
      <FinanceManager summary={data.summary} transactions={data.transactions} />
      <MultiWalletFinancePanel />
    </div>
  );
}
