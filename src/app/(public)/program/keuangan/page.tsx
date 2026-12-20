import { ArrowDownLeft, ArrowUpRight, Wallet } from "lucide-react";
import type { Metadata } from "next";
import { formatRupiah } from "@/core/utils/Money";
import { getCachedFinancialDashboard } from "@/libs/publicCachedQueries";
import { FinanceLedgerTable } from "@/sections/cashbook/organisms/FinanceLedgerTable";
import { Breadcrumb } from "@/sections/landing/molecules/Breadcrumb";

export const metadata: Metadata = {
  title: "Transparansi Keuangan Masjid | LTMNU Kota Tangerang",
  description:
    "Laporan buku kas transparan PC LTMNU Kota Tangerang: total pemasukan, total pengeluaran, saldo kas, dan bukti struk terverifikasi.",
};

export default async function TransparansiKeuanganPage() {
  const { summary, transactions } = await getCachedFinancialDashboard();
  const totalFlow = summary.totalIncome + summary.totalExpense;
  const incomeRatio =
    totalFlow > 0 ? Math.round((summary.totalIncome / totalFlow) * 100) : 50;
  const expenseRatio = totalFlow > 0 ? 100 - incomeRatio : 50;

  return (
    <main className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
      <div className="space-y-4">
        <Breadcrumb
          items={[
            { label: "Program" },
            { label: "Transparansi Keuangan Masjid" },
          ]}
        />
        <div className="max-w-3xl space-y-2">
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-800">
            Akuntabilitas Publik
          </p>
          <h1 className="font-serif text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Transparansi Keuangan &amp; Buku Kas LTMNU
          </h1>
          <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
            Seluruh pemasukan infaq, donasi crowdfunding terverifikasi, dan
            penyaluran pengeluaran ditampilkan secara terbuka beserta bukti
            struk/kwitansi.
          </p>
        </div>
      </div>

      {/* 3 Kartu KPI */}
      <dl className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <div className="rounded-2xl border border-emerald-200 bg-white p-6">
          <dt className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-800">
            <ArrowDownLeft size={16} aria-hidden="true" />
            <span>Total Pemasukan</span>
          </dt>
          <dd className="mt-3 font-mono text-2xl font-bold text-emerald-900">
            {formatRupiah(summary.totalIncome)}
          </dd>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-white p-6">
          <dt className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-800">
            <ArrowUpRight size={16} aria-hidden="true" />
            <span>Total Pengeluaran</span>
          </dt>
          <dd className="mt-3 font-mono text-2xl font-bold text-amber-900">
            {formatRupiah(summary.totalExpense)}
          </dd>
        </div>

        <div className="rounded-2xl border border-emerald-900 bg-emerald-950 p-6 text-white">
          <dt className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
            <Wallet size={16} aria-hidden="true" />
            <span>Saldo Kas Tersedia</span>
          </dt>
          <dd className="mt-3 font-mono text-2xl font-bold text-white">
            {formatRupiah(summary.balance)}
          </dd>
        </div>
      </dl>

      {/* Visualisasi Proporsi Arus Kas */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
          <span className="text-emerald-800">Pemasukan ({incomeRatio}%)</span>
          <span className="text-amber-800">Pengeluaran ({expenseRatio}%)</span>
        </div>
        <div className="mt-3 flex h-4 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full bg-emerald-700 transition-all"
            style={{ width: `${incomeRatio}%` }}
          />
          <div
            className="h-full bg-amber-500 transition-all"
            style={{ width: `${expenseRatio}%` }}
          />
        </div>
      </section>

      <section aria-labelledby="ledger-heading" className="space-y-4">
        <h2
          id="ledger-heading"
          className="font-serif text-2xl font-bold tracking-tight text-slate-950"
        >
          Buku Kas Transaksi Terkini
        </h2>
        <FinanceLedgerTable transactions={transactions} />
      </section>
    </main>
  );
}
