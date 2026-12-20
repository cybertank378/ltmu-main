"use client";

import { useState } from "react";
import type { MasjidBalancesSummaryDTO } from "@/modules/finance/domain/dto/FinanceDTO";

export function useFinanceApi() {
  const [isLoading, setIsLoading] = useState(false);

  async function getBalances(
    masjidId: string,
  ): Promise<MasjidBalancesSummaryDTO | null> {
    setIsLoading(true);
    try {
      const res = await fetch(
        `/api/finance/balances?masjidId=${encodeURIComponent(masjidId)}`,
        { credentials: "include" },
      );
      const body = (await res.json()) as {
        success?: boolean;
        data?: MasjidBalancesSummaryDTO;
      };
      return res.ok && body.success && body.data ? body.data : null;
    } finally {
      setIsLoading(false);
    }
  }

  return { isLoading, getBalances };
}
