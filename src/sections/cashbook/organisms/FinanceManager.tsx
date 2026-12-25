"use client";

import { Plus, Trash2, Upload } from "lucide-react";
import { useActionState, useState } from "react";
import { formatRupiah } from "@/core/utils/Money";
import type {
  FinancialSummaryKPI,
  FinancialTransactionRecord,
} from "@/modules/cashbook/domain/interfaces/CashbookInterfaces";
import {
  deleteTransactionAction,
  type FinanceActionState,
  recordTransactionAction,
} from "@/modules/cashbook/presentation/actions/CashbookActions";
import { Button } from "@/shared-ui/components/Button";
import SelectField from "@/shared-ui/components/SelectField";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/shared-ui/components/Table";
import TextAreaField from "@/shared-ui/components/TextAreaField";
import TextField from "@/shared-ui/components/TextField";

const INITIAL_STATE: FinanceActionState = { ok: false, message: null };

const TYPE_OPTIONS = [
  { value: "INCOME", label: "Pemasukan (INCOME)" },
  { value: "EXPENSE", label: "Pengeluaran (EXPENSE)" },
] as const;

interface FinanceManagerProps {
  readonly summary: FinancialSummaryKPI;
  readonly transactions: readonly FinancialTransactionRecord[];
}

export function FinanceManager({ summary, transactions }: FinanceManagerProps) {
  const [state, formAction, isPending] = useActionState(
    recordTransactionAction,
    INITIAL_STATE,
  );
  const [receiptUrl, setReceiptUrl] = useState("");
  const [uploadingReceipt, setUploadingReceipt] = useState(false);
  const [uploadFeedback, setUploadFeedback] = useState<string | null>(null);

  async function handleReceiptFileChange(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    setUploadingReceipt(true);
    setUploadFeedback(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "receipts");

      const response = await fetch("/api/upload", {
        method: "POST",
        credentials: "include",
        body: formData,
      });

      const payload = (await response.json()) as {
        url?: string;
        error?: string;
      };

      if (!response.ok || !payload.url) {
        setUploadFeedback(payload.error ?? "Gagal mengunggah bukti struk.");
        return;
      }

      setReceiptUrl(payload.url);
      setUploadFeedback(
        "Bukti struk berhasil dikonversi ke WebP dan diunggah.",
      );
    } catch {
      setUploadFeedback("Terjadi kesalahan jaringan saat mengunggah struk.");
    } finally {
      setUploadingReceipt(false);
    }
  }

  return (
    <div className="space-y-8">
      <dl className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <dt className="text-xs font-semibold text-emerald-800">
            Total Pemasukan
          </dt>
          <dd className="mt-2 font-mono text-xl font-bold text-slate-950">
            {formatRupiah(summary.totalIncome)}
          </dd>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <dt className="text-xs font-semibold text-amber-800">
            Total Pengeluaran
          </dt>
          <dd className="mt-2 font-mono text-xl font-bold text-slate-950">
            {formatRupiah(summary.totalExpense)}
          </dd>
        </div>
        <div className="rounded-2xl border border-emerald-900 bg-emerald-950 p-5 text-white">
          <dt className="text-xs font-semibold text-amber-300">Saldo Kas</dt>
          <dd className="mt-2 font-mono text-xl font-bold text-white">
            {formatRupiah(summary.balance)}
          </dd>
        </div>
      </dl>

      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-bold text-slate-950">
          Catat Transaksi Kas Manual
        </h2>
        <form
          action={formAction}
          className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2"
        >
          <SelectField
            id="tx-type"
            name="type"
            label="Jenis Transaksi"
            defaultValue="INCOME"
            options={TYPE_OPTIONS}
          />
          <TextField
            id="tx-category"
            name="category"
            label="Kategori"
            placeholder="Infaq Jumat / Pengadaan Karpet / Kafalah Marbot"
            required
          />
          <TextField
            id="tx-amount"
            name="amount"
            type="number"
            min={1000}
            label="Nominal (Rupiah)"
            placeholder="500000"
            required
          />
          <TextField
            id="tx-date"
            name="transactionDate"
            type="date"
            label="Tanggal Transaksi"
            required
          />
          <TextField
            id="tx-ref"
            name="referenceNo"
            label="Nomor Kwitansi / Referensi (Opsional)"
            placeholder="KW-2026-001"
          />
          <TextField
            id="tx-receipt-url"
            name="receiptUrl"
            label="URL Bukti Struk WebP (Otomatis dari Upload)"
            value={receiptUrl}
            onChange={(e) => setReceiptUrl(e.target.value)}
            placeholder="/uploads/receipts/struk.webp"
          />
          <div className="md:col-span-2">
            <TextField
              id="tx-receipt-file"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              label="Unggah Foto Bukti Struk (Konversi WebP Otomatis)"
              leftIcon={Upload}
              disabled={uploadingReceipt}
              onChange={(e) => void handleReceiptFileChange(e)}
              helperText={uploadFeedback ?? "Maksimal 5 MB (JPEG/PNG/WebP)."}
            />
          </div>
          <div className="md:col-span-2">
            <TextAreaField
              id="tx-desc"
              name="description"
              label="Keterangan Transaksi"
              rows={2}
              required
            />
          </div>
          {state.message ? (
            <output
              className={`md:col-span-2 block rounded-lg px-3 py-2 text-xs font-medium ${
                state.ok
                  ? "bg-emerald-50 text-emerald-900"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {state.message}
            </output>
          ) : null}
          <div className="md:col-span-2 flex justify-end">
            <Button type="submit" leftIcon={Plus} isLoading={isPending}>
              Simpan Transaksi Kas
            </Button>
          </div>
        </form>
      </section>

      <Table>
        <TableHead>
          <TableRow>
            <TableHeaderCell>Tanggal</TableHeaderCell>
            <TableHeaderCell>Jenis</TableHeaderCell>
            <TableHeaderCell>Kategori</TableHeaderCell>
            <TableHeaderCell>Keterangan</TableHeaderCell>
            <TableHeaderCell className="text-right">Nominal</TableHeaderCell>
            <TableHeaderCell className="text-right">Hapus</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {transactions.map((tx) => (
            <TableRow key={tx.id}>
              <TableCell className="font-mono text-xs text-slate-600">
                {new Intl.DateTimeFormat("id-ID", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                }).format(new Date(tx.transactionDate))}
              </TableCell>
              <TableCell className="text-xs font-semibold">{tx.type}</TableCell>
              <TableCell className="text-xs">{tx.category}</TableCell>
              <TableCell className="max-w-xs whitespace-normal text-xs">
                {tx.description}
              </TableCell>
              <TableCell className="text-right font-mono text-xs font-bold">
                {formatRupiah(tx.amount)}
              </TableCell>
              <TableCell className="text-right">
                <form action={deleteTransactionAction} className="inline-flex">
                  <TextField name="id" type="hidden" defaultValue={tx.id} />
                  <Button
                    type="submit"
                    size="sm"
                    variant="ghost"
                    aria-label="Hapus transaksi"
                  >
                    <Trash2 size={14} />
                  </Button>
                </form>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
