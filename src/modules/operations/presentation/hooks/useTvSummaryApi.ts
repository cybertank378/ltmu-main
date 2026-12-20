"use client";

import type { TvSummaryPayload } from "@/modules/operations/application/services/PremiumEcosystemService";

export function useTvSummaryApi() {
  async function fetchTvSummary(
    masjidId?: string,
  ): Promise<TvSummaryPayload | null> {
    try {
      const query = masjidId ? `?masjidId=${encodeURIComponent(masjidId)}` : "";
      const res = await fetch(`/api/premium/tv-summary${query}`, {
        cache: "no-store",
      });
      const body = (await res.json()) as {
        success?: boolean;
        data?: TvSummaryPayload;
      };
      return res.ok && body.success && body.data ? body.data : null;
    } catch {
      return null;
    }
  }

  return { fetchTvSummary };
}
