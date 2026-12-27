"use client";

import { useState } from "react";
import type { SecurityScoreResponseDTO } from "@/modules/security/domain/interfaces/SecurityScoreInterfaces";

interface ApiEnvelope<TData> {
  readonly success: boolean;
  readonly data?: TData;
  readonly error?: {
    readonly message?: string;
  };
}

export function useSecurityScoreApi() {
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function refreshScore(): Promise<SecurityScoreResponseDTO | null> {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const res = await fetch("/api/security/score", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });
      const json = (await res.json()) as ApiEnvelope<SecurityScoreResponseDTO>;
      if (!res.ok || !json.success || !json.data) {
        setErrorMessage(
          json.error?.message ?? "Gagal memuat skor keamanan terbaru.",
        );
        return null;
      }
      return json.data;
    } catch {
      setErrorMessage("Kesalahan jaringan saat memeriksa skor keamanan.");
      return null;
    } finally {
      setIsLoading(false);
    }
  }

  return {
    isLoading,
    errorMessage,
    refreshScore,
  };
}
