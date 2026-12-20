"use client";

import { Eye, Search, X } from "lucide-react";
import Image from "next/image";
import { useMemo, useState } from "react";
import { formatRupiah } from "@/core/utils/Money";
import type { FinancialTransactionRecord } from "@/modules/cashbook/domain/interfaces/CashbookInterfaces";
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
import TextField from "@/shared-ui/components/TextField";

interface FinanceLedgerTableProps {
  readonly transactions: readonly FinancialTransactionRecord[];
}

const TYPE_OPTIONS = [
  { value: "ALL", label: "Semua Jenis" },
  { value: "INCOME", label: "Pemasukan (INCOME)" },
  { value: "EXPENSE", label: "Pengeluaran (EXPENSE)" },
] as const;

export function FinanceLedgerTable({ transactions }: FinanceLedgerTableProps) {
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [receiptPreview, setReceiptPreview] = useState<{
    readonly url: string;
    readonly alt: string;
  } | null>(null);

  const categoryOptions = useMemo(() => {
    const categories = Array.from(new Set(transactions.map((t) => t.category)));
    return [
      { value: "ALL", label: "Semua Kategori" },
      ...categories.map((c) => ({ value: c, label: c })),
    ];
  }, [transactions]);

  const filtered = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (typeFilter !== "ALL" && tx.type !== typeFilter) {
        return false;
      }
      if (categoryFilter !== "ALL" && tx.category !== categoryFilter) {
        return false;
      }
      if (query) {
        const haystack =
          `${tx.description} ${tx.category} ${tx.referenceNo ?? ""}`.toLowerCase();
        return haystack.includes(query);
      }
      return true;
    });
  }, [transactions, typeFilter, categoryFilter, searchQuery]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 md:grid-cols-12">
        <div className="md:col-span-6">
          <TextField
            id="finance-search"
            label="Cari Keterangan / Referensi"
            placeholder="Cari transaksi kas..."
            leftIcon={Search}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="md:col-span-3">
          <SelectField
            id="finance-type"
            label="Jenis Transaksi"
            options={TYPE_OPTIONS}
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          />
        </div>
        <div className="md:col-span-3">
          <SelectField
            id="finance-category"
            label="Kategori"
            options={categoryOptions}
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          />
        </div>
      </div>

      <Table>
        <TableHead>
          <TableRow>
            <TableHeaderCell>Tanggal</TableHeaderCell>
            <TableHeaderCell>Jenis</TableHeaderCell>
            <TableHeaderCell>Kategori</TableHeaderCell>
            <TableHeaderCell>Keterangan</TableHeaderCell>
            <TableHeaderCell className="text-right">Nominal</TableHeaderCell>
            <TableHeaderCell className="text-right">Struk</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {filtered.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="text-center text-slate-500">
                Belum ada transaksi kas yang cocok dengan filter ini.
              </TableCell>
            </TableRow>
          ) : (
            filtered.map((tx) => (
              <TableRow key={tx.id}>
                <TableCell className="font-mono text-xs text-slate-600">
                  {new Intl.DateTimeFormat("id-ID", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  }).format(new Date(tx.transactionDate))}
                </TableCell>
                <TableCell>
                  <span
                    className={`rounded-md px-2 py-0.5 text-xs font-semibold ${
                      tx.type === "INCOME"
                        ? "bg-emerald-50 text-emerald-800"
                        : "bg-amber-50 text-amber-800"
                    }`}
                  >
                    {tx.type === "INCOME" ? "Pemasukan" : "Pengeluaran"}
                  </span>
                </TableCell>
                <TableCell className="text-xs font-medium text-slate-700">
                  {tx.category}
                </TableCell>
                <TableCell className="max-w-xs whitespace-normal text-xs text-slate-700">
                  {tx.description}
                </TableCell>
                <TableCell
                  className={`text-right font-mono text-xs font-bold ${
                    tx.type === "INCOME" ? "text-emerald-800" : "text-red-700"
                  }`}
                >
                  {tx.type === "INCOME" ? "+" : "-"}
                  {formatRupiah(tx.amount)}
                </TableCell>
                <TableCell className="text-right">
                  {tx.receiptUrl ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      leftIcon={Eye}
                      onClick={() =>
                        setReceiptPreview({
                          url: tx.receiptUrl ?? "",
                          alt: tx.receiptAlt ?? `Bukti struk ${tx.category}`,
                        })
                      }
                    >
                      Lihat Struk
                    </Button>
                  ) : (
                    <span className="text-xs text-slate-400">—</span>
                  )}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      {receiptPreview ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau Bukti Struk"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4"
        >
          <div className="w-full max-w-xl rounded-2xl bg-white p-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <p className="text-sm font-bold text-slate-950">
                Bukti Struk / Kwitansi Transaksi
              </p>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setReceiptPreview(null)}
              >
                <X size={18} />
              </Button>
            </div>
            <div className="relative mt-4 h-96 w-full overflow-hidden rounded-xl bg-slate-100">
              <Image
                src={receiptPreview.url}
                alt={receiptPreview.alt}
                fill
                unoptimized
                className="object-contain"
              />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
