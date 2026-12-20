"use client";

import { useState } from "react";
import type {
  CampaignDTO,
  CampaignType,
  SubmitGoodsClaimInput,
} from "@/modules/crowdfunding/domain/dto/CrowdfundingDTO";

export type ClaimDecision = "APPROVE" | "REJECT";

export type HandoverProofMimeType =
  | "image/jpeg"
  | "image/png"
  | "image/webp"
  | "application/pdf";

export interface ConfirmHandoverPayload {
  readonly proofStoragePath: string;
  readonly proofFileName: string;
  readonly proofMimeType: HandoverProofMimeType;
}

export interface CrowdfundingActionResult {
  readonly ok: boolean;
  readonly status?: number;
  readonly errorMessage?: string;
}

interface ApiEnvelope {
  readonly success?: boolean;
  readonly error?: { readonly message?: string };
}

function resolvePrivateFileErrorMessage(
  status: number,
  fallback?: string,
): string {
  if (status === 401) {
    return "Sesi Anda tidak valid atau telah berakhir (401). Silakan masuk kembali.";
  }
  if (status === 403) {
    return "Akses ditolak (403). Peran Anda tidak memiliki izin membuka dokumen privat ini.";
  }
  if (status === 404) {
    return "Dokumen privat tidak ditemukan (404). Periksa kembali ID dokumen.";
  }
  return fallback ?? "Gagal mengakses dokumen privat.";
}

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
  ): Promise<CrowdfundingActionResult> {
    setIsLoading(true);
    try {
      const response = await fetch("/api/crowdfunding/claims", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const body = (await response.json().catch(() => ({}))) as ApiEnvelope;
      if (!response.ok || !body.success) {
        return {
          ok: false,
          status: response.status,
          errorMessage:
            body.error?.message ?? "Gagal mengajukan klaim hibah barang.",
        };
      }
      return { ok: true, status: response.status };
    } catch {
      return {
        ok: false,
        errorMessage: "Terjadi kesalahan jaringan saat mengirim klaim.",
      };
    } finally {
      setIsLoading(false);
    }
  }

  async function approveClaim(
    claimId: string,
    decision: ClaimDecision,
  ): Promise<CrowdfundingActionResult> {
    setIsLoading(true);
    try {
      const response = await fetch(
        `/api/crowdfunding/claims/${encodeURIComponent(claimId.trim())}/approve`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ decision }),
        },
      );
      const body = (await response.json().catch(() => ({}))) as ApiEnvelope;
      if (!response.ok || !body.success) {
        return {
          ok: false,
          status: response.status,
          errorMessage:
            body.error?.message ??
            (decision === "APPROVE"
              ? "Gagal menyetujui klaim hibah barang."
              : "Gagal menolak klaim hibah barang."),
        };
      }
      return { ok: true, status: response.status };
    } catch {
      return {
        ok: false,
        errorMessage: "Tidak dapat terhubung ke endpoint persetujuan hibah.",
      };
    } finally {
      setIsLoading(false);
    }
  }

  async function confirmHandover(
    claimId: string,
    payload: ConfirmHandoverPayload,
  ): Promise<CrowdfundingActionResult> {
    setIsLoading(true);
    try {
      const response = await fetch(
        `/api/crowdfunding/claims/${encodeURIComponent(claimId.trim())}/handover`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const body = (await response.json().catch(() => ({}))) as ApiEnvelope;
      if (!response.ok || !body.success) {
        return {
          ok: false,
          status: response.status,
          errorMessage:
            body.error?.message ?? "Gagal mengonfirmasi serah terima.",
        };
      }
      return { ok: true, status: response.status };
    } catch {
      return {
        ok: false,
        errorMessage: "Tidak dapat terhubung ke endpoint serah terima hibah.",
      };
    } finally {
      setIsLoading(false);
    }
  }

  async function openPrivateDocument(
    documentId: string,
  ): Promise<CrowdfundingActionResult> {
    setIsLoading(true);
    try {
      const response = await fetch(
        `/api/files/${encodeURIComponent(documentId.trim())}`,
        {
          method: "GET",
          credentials: "include",
        },
      );
      if (!response.ok) {
        const body = (await response.json().catch(() => ({}))) as ApiEnvelope;
        return {
          ok: false,
          status: response.status,
          errorMessage: resolvePrivateFileErrorMessage(
            response.status,
            body.error?.message,
          ),
        };
      }
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      window.open(objectUrl, "_blank", "noopener,noreferrer");
      setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
      return { ok: true, status: response.status };
    } catch {
      return {
        ok: false,
        errorMessage: "Tidak dapat terhubung ke layanan streaming dokumen.",
      };
    } finally {
      setIsLoading(false);
    }
  }

  return {
    isLoading,
    listCampaigns,
    submitClaim,
    approveClaim,
    confirmHandover,
    openPrivateDocument,
  };
}
