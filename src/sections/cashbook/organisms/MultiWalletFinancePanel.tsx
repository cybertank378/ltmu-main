"use client";

import {
  FileSpreadsheet,
  Plus,
  Printer,
  RefreshCw,
  Wallet,
} from "lucide-react";
import { type FormEvent, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type {
  LedgerEntryType,
  WalletBalanceDTO,
  WalletType,
  WeeklyReportDTO,
} from "@/modules/finance/domain/dto/FinanceDTO";
import { useFinanceApi } from "@/modules/finance/presentation/hooks/useFinanceApi";
import { ClientOnlyChartFrame } from "@/sections/dashboard/atoms/ClientOnlyChartFrame";
import { Button } from "@/shared-ui/components/Button";
import SelectField from "@/shared-ui/components/SelectField";
import TextField from "@/shared-ui/components/TextField";

const WALLET_OPTIONS = [
  { value: "OPERASIONAL", label: "Kas Operasional" },
  { value: "PEMBANGUNAN", label: "Pembangunan Masjid" },
  { value: "YATIM", label: "Santunan Yatim" },
  { value: "SOSIAL", label: "Dana Sosial" },
] as const;

const FLOW_OPTIONS = [
  { value: "IN", label: "Pemasukan (IN)" },
  { value: "OUT", label: "Pengeluaran (OUT)" },
] as const;

function formatIdr(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function getDefaultPeriod(): { start: string; end: string } {
  const end = new Date();
  const start = new Date(end.getTime() - 7 * 24 * 60 * 60 * 1000);
  return {
    start: start.toISOString().slice(0, 10),
    end: end.toISOString().slice(0, 10),
  };
}

export function MultiWalletFinancePanel() {
  const { isLoading, getBalances, recordTransaction, getWeeklyReport } =
    useFinanceApi();
  const initialPeriod = getDefaultPeriod();

  const [masjidId, setMasjidId] = useState("default-masjid");
  const [periodStart, setPeriodStart] = useState(initialPeriod.start);
  const [periodEnd, setPeriodEnd] = useState(initialPeriod.end);
  const [balances, setBalances] = useState<readonly WalletBalanceDTO[]>([]);
  const [grandTotal, setGrandTotal] = useState<number | null>(null);
  const [weeklyReport, setWeeklyReport] = useState<WeeklyReportDTO | null>(
    null,
  );
  const [walletType, setWalletType] = useState<WalletType>("OPERASIONAL");
  const [txType, setTxType] = useState<LedgerEntryType>("IN");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Infaq Jumat");
  const [description, setDescription] = useState("");
  const [feedback, setFeedback] = useState<{
    readonly ok: boolean;
    readonly text: string;
  } | null>(null);

  async function handleFetchBalances() {
    setFeedback(null);
    const result = await getBalances(masjidId);
    if (!result.ok || !result.data) {
      setFeedback({
        ok: false,
        text: result.errorMessage ?? "Gagal memuat saldo multi-wallet.",
      });
      return;
    }
    setBalances(result.data.wallets);
    setGrandTotal(result.data.grandTotalBalance);
    setFeedback({ ok: true, text: "Saldo multi-wallet berhasil dimuat." });
  }

  async function handleRecordLedger(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setFeedback({
        ok: false,
        text: "Nominal transaksi harus lebih dari Rp 0.",
      });
      return;
    }

    const result = await recordTransaction({
      masjidId: masjidId.trim(),
      walletType,
      type: txType,
      amount: numericAmount,
      category: category.trim(),
      description: description.trim() || undefined,
      transactionDate: new Date().toISOString(),
    });
    if (!result.ok) {
      setFeedback({
        ok: false,
        text: result.errorMessage ?? "Gagal mencatat transaksi multi-wallet.",
      });
      return;
    }

    setAmount("");
    setDescription("");
    setFeedback({
      ok: true,
      text: "Transaksi FinanceLedger multi-wallet berhasil dicatat.",
    });
    const refreshed = await getBalances(masjidId);
    if (refreshed.ok && refreshed.data) {
      setBalances(refreshed.data.wallets);
      setGrandTotal(refreshed.data.grandTotalBalance);
    }
  }

  async function handleWeeklyReport(format: "json" | "csv" | "html") {
    setFeedback(null);
    const result = await getWeeklyReport({
      masjidId,
      periodStart,
      periodEnd,
      format,
    });
    if (!result.ok) {
      setFeedback({
        ok: false,
        text: result.errorMessage ?? "Gagal membuat laporan mingguan.",
      });
      return;
    }
    if (format === "json" && result.data) {
      setWeeklyReport(result.data);
      setFeedback({ ok: true, text: "Laporan mingguan berhasil dimuat." });
      return;
    }
    setFeedback({
      ok: true,
      text:
        format === "csv"
          ? "Berkas CSV laporan mingguan berhasil diunduh."
          : "Pratinjau cetak laporan mingguan dibuka di tab baru.",
    });
  }

  const chartData = balances.map((w) => ({
    wallet: w.walletType,
    masuk: w.totalIn,
    keluar: w.totalOut,
    saldo: w.balance,
  }));

  return (
    <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-ltmnu-200 bg-ltmnu-50 text-ltmnu-800">
            <Wallet size={18} aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-serif text-lg font-bold text-slate-950">
              Buku Kas Multi-Wallet &amp; Laporan Mingguan
            </h2>
            <p className="text-xs text-slate-500">
              Terpadu dengan <code>FinanceLedger</code> (OPERASIONAL,
              PEMBANGUNAN, YATIM, SOSIAL) dan ekspor mingguan.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            leftIcon={RefreshCw}
            isLoading={isLoading}
            onClick={() => void handleFetchBalances()}
          >
            Muat Saldo
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            leftIcon={FileSpreadsheet}
            isLoading={isLoading}
            onClick={() => void handleWeeklyReport("json")}
          >
            Ringkasan Mingguan
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            leftIcon={FileSpreadsheet}
            isLoading={isLoading}
            onClick={() => void handleWeeklyReport("csv")}
          >
            Unduh CSV
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            leftIcon={Printer}
            isLoading={isLoading}
            onClick={() => void handleWeeklyReport("html")}
          >
            Cetak HTML
          </Button>
        </div>
      </div>

      {/* Period Filter for Weekly Report */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <TextField
          id="mw-masjid-id"
          name="masjidId"
          label="ID Masjid"
          value={masjidId}
          onChange={(e) => setMasjidId(e.target.value)}
          required
        />
        <TextField
          id="mw-period-start"
          name="periodStart"
          type="date"
          label="Periode Mulai"
          value={periodStart}
          onChange={(e) => setPeriodStart(e.target.value)}
        />
        <TextField
          id="mw-period-end"
          name="periodEnd"
          type="date"
          label="Periode Akhir"
          value={periodEnd}
          onChange={(e) => setPeriodEnd(e.target.value)}
        />
      </div>

      {balances.length > 0 ? (
        <div className="space-y-4">
          <dl className="grid grid-cols-2 gap-3 lg:grid-cols-5">
            {balances.map((item) => (
              <div
                key={item.walletType}
                className="rounded-xl border border-ltmnu-200 bg-ltmnu-50/60 p-3.5"
              >
                <dt className="text-[11px] font-semibold text-ltmnu-900">
                  {item.walletType}
                </dt>
                <dd className="mt-1 font-mono text-base font-bold text-ltmnu-950">
                  {formatIdr(item.balance)}
                </dd>
              </div>
            ))}
            {grandTotal !== null ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5">
                <dt className="text-[11px] font-semibold text-amber-900">
                  TOTAL SALDO
                </dt>
                <dd className="mt-1 font-mono text-base font-bold text-amber-950">
                  {formatIdr(grandTotal)}
                </dd>
              </div>
            ) : null}
          </dl>

          <div className="rounded-xl border border-slate-200 p-4">
            <p className="mb-2 text-xs font-bold text-slate-700">
              Grafik Arus Kas &amp; Saldo per Dompet
            </p>
            <ClientOnlyChartFrame height={220}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="wallet" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar
                    dataKey="masuk"
                    name="Masuk"
                    fill="#047857"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="keluar"
                    name="Keluar"
                    fill="#b45309"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="saldo"
                    name="Saldo"
                    fill="#0f766e"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ClientOnlyChartFrame>
          </div>
        </div>
      ) : null}

      {weeklyReport ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950">
          <p className="font-bold">
            Ringkasan Laporan Mingguan ({weeklyReport.periodStart} s.d.{" "}
            {weeklyReport.periodEnd})
          </p>
          <p className="mt-1">
            Total Pemasukan:{" "}
            <span className="font-mono font-bold">
              {formatIdr(weeklyReport.totalIn)}
            </span>{" "}
            · Total Pengeluaran:{" "}
            <span className="font-mono font-bold">
              {formatIdr(weeklyReport.totalOut)}
            </span>{" "}
            · Surplus/Defisit:{" "}
            <span className="font-mono font-bold">
              {formatIdr(weeklyReport.netChange)}
            </span>
          </p>
        </div>
      ) : null}

      <form
        onSubmit={handleRecordLedger}
        className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2 lg:grid-cols-12"
      >
        <div className="lg:col-span-3">
          <SelectField
            id="mw-wallet"
            name="walletType"
            label="Dompet / Wallet"
            value={walletType}
            onChange={(e) => setWalletType(e.target.value as WalletType)}
            options={WALLET_OPTIONS}
          />
        </div>
        <div className="lg:col-span-2">
          <SelectField
            id="mw-type"
            name="type"
            label="Arus Kas"
            value={txType}
            onChange={(e) => setTxType(e.target.value as LedgerEntryType)}
            options={FLOW_OPTIONS}
          />
        </div>
        <div className="lg:col-span-2">
          <TextField
            id="mw-amount"
            name="amount"
            type="number"
            label="Nominal (Rp)"
            placeholder="500000"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
        </div>
        <div className="lg:col-span-3">
          <TextField
            id="mw-category"
            name="category"
            label="Kategori"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            required
          />
        </div>
        <div className="flex items-end lg:col-span-2">
          <Button type="submit" fullWidth leftIcon={Plus} isLoading={isLoading}>
            Catat
          </Button>
        </div>
        <div className="sm:col-span-2 lg:col-span-12">
          <TextField
            id="mw-desc"
            name="description"
            label="Keterangan (Opsional)"
            placeholder="Catatan transaksi multi-wallet..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
      </form>

      {feedback ? (
        <output
          className={`block rounded-lg px-3.5 py-2 text-xs font-semibold ${
            feedback.ok
              ? "border border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {feedback.text}
        </output>
      ) : null}
    </section>
  );
}
