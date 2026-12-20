"use client";

import { useState } from "react";
import type {
  CampaignDTO,
  CampaignType,
  SubmitGoodsClaimInput,
} from "@/modules/crowdfunding/domain/dto/CrowdfundingDTO";

export function useCrowdfundingApi() {
  const [isLoading, setIsLoading] = useState(false);

  async function listCampaigns(
    type?: CampaignType,
  ): Promise<readonly CampaignDTO[]> {
    setIsLoading(true);
    try {
      const qs = type ? `?type=${encodeURIComponent(type)}` : "";
      const res = await fetch(`/api/crowdfunding/campaigns${qs}`, {
        credentials: "include",
      });
      const body = (await res.json()) as {
        success?: boolean;
        data?: CampaignDTO[];
      };
      return res.ok && body.success && body.data ? body.data : [];
    } finally {
      setIsLoading(false);
    }
  }

  async function submitClaim(
    input: SubmitGoodsClaimInput,
  ): Promise<{ readonly ok: boolean; readonly errorMessage?: string }> {
    setIsLoading(true);
    try {
      const response = await fetch("/api/crowdfunding/claims", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const body = (await response.json()) as {
        success?: boolean;
        error?: { message?: string };
      };
      if (!response.ok || !body.success) {
        return {
          ok: false,
          errorMessage:
            body.error?.message ?? "Gagal mengajukan klaim hibah barang.",
        };
      }
      return { ok: true };
    } catch {
      return {
        ok: false,
        errorMessage: "Terjadi kesalahan jaringan saat mengirim klaim.",
      };
    } finally {
      setIsLoading(false);
    }
  }

  return { isLoading, listCampaigns, submitClaim };
}
