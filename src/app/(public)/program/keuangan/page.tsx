import type { Metadata } from "next";
import { getCachedFinancialDashboard } from "@/libs/publicCachedQueries";
import { CashbookPublicSection } from "@/sections/cashbook/pages/CashbookPublicSection";

export const metadata: Metadata = {
  title: "Transparansi Keuangan Masjid | LTMNU Kota Tangerang",
  description:
    "Laporan buku kas transparan PC LTMNU Kota Tangerang: total pemasukan, total pengeluaran, saldo kas, dan bukti struk terverifikasi.",
};

export default async function TransparansiKeuanganPage() {
  const { summary, transactions } = await getCachedFinancialDashboard();
  return (
    <CashbookPublicSection summary={summary} transactions={transactions} />
  );
}
