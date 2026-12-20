"use client";

import { useState } from "react";
import type {
  CreatePublicationInput,
  ListPublicationsQuery,
  PublicationResponseDTO,
} from "@/modules/publications/domain/dto/PublicationDTO";

interface ApiEnvelope<T> {
  readonly success: boolean;
  readonly data?: T;
  readonly error?: {
    readonly code: string;
    readonly message: string;
  };
}

export function usePublicationsApi() {
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function listPublications(
    query: ListPublicationsQuery = {},
  ): Promise<PublicationResponseDTO[]> {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const searchParams = new URLSearchParams();
      if (query.page) searchParams.set("page", String(query.page));
      if (query.limit) searchParams.set("limit", String(query.limit));
      if (query.category) searchParams.set("category", query.category);
      if (query.status) searchParams.set("status", query.status);
      if (query.search) searchParams.set("search", query.search);
      if (query.includeDeleted) searchParams.set("includeDeleted", "true");

      const response = await fetch(
        `/api/publications?${searchParams.toString()}`,
        { credentials: "include" },
      );
      const body = (await response.json()) as ApiEnvelope<
        PublicationResponseDTO[]
      >;

      if (!response.ok || !body.success || !body.data) {
        setErrorMessage(body.error?.message ?? "Gagal memuat publikasi.");
        return [];
      }
      return body.data;
    } catch {
      setErrorMessage("Terjadi kesalahan jaringan saat memuat publikasi.");
      return [];
    } finally {
      setIsLoading(false);
    }
  }

  async function createPublication(
    input: CreatePublicationInput,
  ): Promise<PublicationResponseDTO | null> {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const response = await fetch("/api/publications", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const body =
        (await response.json()) as ApiEnvelope<PublicationResponseDTO>;
      if (!response.ok || !body.success || !body.data) {
        setErrorMessage(body.error?.message ?? "Gagal membuat publikasi.");
        return null;
      }
      return body.data;
    } catch {
      setErrorMessage("Terjadi kesalahan jaringan saat menyimpan publikasi.");
      return null;
    } finally {
      setIsLoading(false);
    }
  }

  async function softDeletePublication(id: string): Promise<boolean> {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const response = await fetch(
        `/api/publications/${encodeURIComponent(id)}`,
        {
          method: "DELETE",
          credentials: "include",
        },
      );
      const body =
        (await response.json()) as ApiEnvelope<PublicationResponseDTO>;
      if (!response.ok || !body.success) {
        setErrorMessage(body.error?.message ?? "Gagal menghapus publikasi.");
        return false;
      }
      return true;
    } catch {
      setErrorMessage("Terjadi kesalahan jaringan saat menghapus publikasi.");
      return false;
    } finally {
      setIsLoading(false);
    }
  }

  async function restorePublication(id: string): Promise<boolean> {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const response = await fetch(
        `/api/publications/${encodeURIComponent(id)}/restore`,
        {
          method: "POST",
          credentials: "include",
        },
      );
      const body =
        (await response.json()) as ApiEnvelope<PublicationResponseDTO>;
      if (!response.ok || !body.success) {
        setErrorMessage(body.error?.message ?? "Gagal memulihkan publikasi.");
        return false;
      }
      return true;
    } catch {
      setErrorMessage("Terjadi kesalahan jaringan saat memulihkan publikasi.");
      return false;
    } finally {
      setIsLoading(false);
    }
  }

  async function downloadDirectoryCsv(): Promise<boolean> {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const response = await fetch("/api/public/export", {
        method: "GET",
        credentials: "include",
      });
      if (!response.ok) {
        setErrorMessage("Gagal mengunduh CSV direktori masjid.");
        return false;
      }
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      anchor.download = "direktori-masjid-ltmnu-tangerang.csv";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(objectUrl);
      return true;
    } catch {
      setErrorMessage("Terjadi kesalahan jaringan saat mengunduh CSV.");
      return false;
    } finally {
      setIsLoading(false);
    }
  }

  return {
    isLoading,
    errorMessage,
    listPublications,
    createPublication,
    softDeletePublication,
    restorePublication,
    downloadDirectoryCsv,
  };
}
