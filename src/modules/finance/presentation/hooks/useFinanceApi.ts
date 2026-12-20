"use client";

import { useState } from "react";
import type {
  LedgerEntryType,
  MasjidBalancesSummaryDTO,
  WalletType,
  WeeklyReportDTO,
} from "@/modules/finance/domain/dto/FinanceDTO";

export interface RecordLedgerTransactionPayload {
  readonly masjidId: string;
  readonly walletType: WalletType;
  readonly type: LedgerEntryType;
  readonly amount: number;
  readonly category: string;
  readonly description?: string;
  readonly proofDocId?: string | null;
  readonly transactionDate: string;
}

export interface WeeklyReportRequestPayload {
  readonly masjidId: string;
  readonly periodStart: string;
  readonly periodEnd: string;
  readonly format?: "json" | "csv" | "html";
}

export interface FinanceApiResult<TData = void> {
  readonly ok: boolean;
  readonly data?: TData;
  readonly errorMessage?: string;
}

interface ApiEnvelope<TData> {
  readonly success?: boolean;
  readonly data?: TData;
  readonly error?: { readonly message?: string };
}

export function useFinanceApi() {
  const [isLoading, setIsLoading] = useState(false);

  async function getBalances(
    masjidId: string,
  ): Promise<FinanceApiResult<MasjidBalancesSummaryDTO>> {
    setIsLoading(true);
    try {
      const response = await fetch(
        `/api/finance/balances?masjidId=${encodeURIComponent(masjidId.trim())}`,
        { credentials: "include" },
      );
      const body = (await response
        .json()
        .catch(() => ({}))) as ApiEnvelope<MasjidBalancesSummaryDTO>;
      if (!response.ok || !body.success || !body.data) {
        return {
          ok: false,
          errorMessage:
            body.error?.message ?? "Gagal memuat saldo multi-wallet.",
        };
      }
      return { ok: true, data: body.data };
    } catch {
      return {
        ok: false,
        errorMessage: "Gagal terhubung ke endpoint /api/finance/balances.",
      };
    } finally {
      setIsLoading(false);
    }
  }

  async function recordTransaction(
    payload: RecordLedgerTransactionPayload,
  ): Promise<FinanceApiResult> {
    setIsLoading(true);
    try {
      const response = await fetch("/api/finance/transactions", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = (await response.json().catch(() => ({}))) as ApiEnvelope<
        Record<string, unknown>
      >;
      if (!response.ok || !body.success) {
        return {
          ok: false,
          errorMessage:
            body.error?.message ?? "Gagal mencatat transaksi multi-wallet.",
        };
      }
      return { ok: true };
    } catch {
      return {
        ok: false,
        errorMessage: "Gagal terhubung ke endpoint /api/finance/transactions.",
      };
    } finally {
      setIsLoading(false);
    }
  }

  async function getWeeklyReport(
    payload: WeeklyReportRequestPayload,
  ): Promise<FinanceApiResult<WeeklyReportDTO>> {
    setIsLoading(true);
    try {
      const format = payload.format ?? "json";
      const params = new URLSearchParams({
        masjidId: payload.masjidId.trim(),
        periodStart: payload.periodStart,
        periodEnd: payload.periodEnd,
        format,
      });
      const url = `/api/finance/reports/weekly?${params.toString()}`;

      if (format === "csv" || format === "html") {
        const response = await fetch(url, { credentials: "include" });
        if (!response.ok) {
          const body = (await response.json().catch(() => ({}))) as ApiEnvelope<
            Record<string, unknown>
          >;
          return {
            ok: false,
            errorMessage:
              body.error?.message ?? "Gagal mengunduh laporan mingguan.",
          };
        }
        const blob = await response.blob();
        const objectUrl = URL.createObjectURL(blob);
        if (format === "csv") {
          const anchor = document.createElement("a");
          anchor.href = objectUrl;
          anchor.download = `laporan-kas-${payload.masjidId.trim()}.csv`;
          document.body.appendChild(anchor);
          anchor.click();
          anchor.remove();
        } else {
          window.open(objectUrl, "_blank", "noopener,noreferrer");
        }
        setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
        return { ok: true };
      }

      const response = await fetch(url, { credentials: "include" });
      const body = (await response
        .json()
        .catch(() => ({}))) as ApiEnvelope<WeeklyReportDTO>;
      if (!response.ok || !body.success || !body.data) {
        return {
          ok: false,
          errorMessage:
            body.error?.message ?? "Gagal membuat laporan mingguan.",
        };
      }
      return { ok: true, data: body.data };
    } catch {
      return {
        ok: false,
        errorMessage:
          "Gagal terhubung ke endpoint /api/finance/reports/weekly.",
      };
    } finally {
      setIsLoading(false);
    }
  }

  return {
    isLoading,
    getBalances,
    recordTransaction,
    getWeeklyReport,
  };
}
