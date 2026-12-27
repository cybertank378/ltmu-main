import type { Metadata } from "next";
import { buildPublicMetadata } from "@/core/seo/metadata";
import { getCachedFinancialDashboard } from "@/libs/publicCachedQueries";
import { CashbookPublicSection } from "@/sections/cashbook/pages/CashbookPublicSection";

export const metadata: Metadata = buildPublicMetadata({
  title: "Transparansi Keuangan Masjid",
  description:
    "Laporan buku kas transparan LTMNU Kota Tangerang: total pemasukan, total pengeluaran, saldo kas, dan bukti struk terverifikasi.",
  path: "/program/keuangan",
});

export default async function TransparansiKeuanganPage() {
  const { summary, transactions } = await getCachedFinancialDashboard();
  return (
    <CashbookPublicSection summary={summary} transactions={transactions} />
  );
}
