"use client";

import { useCallback, useState } from "react";
import type {
  CreateContentRequestDTO,
  UpdateContentRequestDTO,
} from "@/modules/cms/domain/dto/ContentRequestDTO";
import type {
  ContentResponseDTO,
  PaginatedContentResponseDTO,
} from "@/modules/cms/domain/dto/ContentResponseDTO";
import type { ContentFilter } from "@/modules/cms/domain/types/ContentFilter";

interface ApiEnvelope<TData> {
  readonly success: boolean;
  readonly data?: TData;
  readonly error?: {
    readonly message?: string;
  };
}

export function useContentApi() {
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const paginateContents = useCallback(
    async (
      filter: ContentFilter = {},
    ): Promise<PaginatedContentResponseDTO | null> => {
      setIsLoading(true);
      setErrorMessage(null);
      try {
        const params = new URLSearchParams();
        if (filter.search) params.set("search", filter.search);
        if (filter.locale) params.set("locale", filter.locale);
        if (filter.status) params.set("status", filter.status);
        if (filter.includeDeleted) params.set("includeDeleted", "true");
        if (filter.page) params.set("page", String(filter.page));
        if (filter.limit) params.set("limit", String(filter.limit));

        const res = await fetch(`/api/contents?${params.toString()}`, {
          cache: "no-store",
          credentials: "include",
        });
        const json =
          (await res.json()) as ApiEnvelope<PaginatedContentResponseDTO>;
        if (!res.ok || !json.success || !json.data) {
          setErrorMessage(json.error?.message ?? "Gagal memuat daftar konten.");
          return null;
        }
        return json.data;
      } catch {
        setErrorMessage("Kesalahan jaringan saat memuat konten.");
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const getContentById = useCallback(
    async (id: string): Promise<ContentResponseDTO | null> => {
      setIsLoading(true);
      setErrorMessage(null);
      try {
        const res = await fetch(`/api/contents/${encodeURIComponent(id)}`, {
          cache: "no-store",
          credentials: "include",
        });
        const json = (await res.json()) as ApiEnvelope<ContentResponseDTO>;
        if (!res.ok || !json.success || !json.data) {
          setErrorMessage(json.error?.message ?? "Konten tidak ditemukan.");
          return null;
        }
        return json.data;
      } catch {
        setErrorMessage("Kesalahan jaringan saat memuat detail konten.");
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const createContent = useCallback(
    async (
      payload: CreateContentRequestDTO,
    ): Promise<ContentResponseDTO | null> => {
      setIsLoading(true);
      setErrorMessage(null);
      try {
        const res = await fetch("/api/contents", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const json = (await res.json()) as ApiEnvelope<ContentResponseDTO>;
        if (!res.ok || !json.success || !json.data) {
          setErrorMessage(json.error?.message ?? "Gagal membuat konten.");
          return null;
        }
        return json.data;
      } catch {
        setErrorMessage("Kesalahan jaringan saat menyimpan konten.");
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const updateContent = useCallback(
    async (
      id: string,
      payload: UpdateContentRequestDTO,
    ): Promise<ContentResponseDTO | null> => {
      setIsLoading(true);
      setErrorMessage(null);
      try {
        const res = await fetch(`/api/contents/${encodeURIComponent(id)}`, {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const json = (await res.json()) as ApiEnvelope<ContentResponseDTO>;
        if (!res.ok || !json.success || !json.data) {
          setErrorMessage(json.error?.message ?? "Gagal memperbarui konten.");
          return null;
        }
        return json.data;
      } catch {
        setErrorMessage("Kesalahan jaringan saat memperbarui konten.");
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const deleteContent = useCallback(async (id: string): Promise<boolean> => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const res = await fetch(`/api/contents/${encodeURIComponent(id)}`, {
        method: "DELETE",
        credentials: "include",
      });
      const json = (await res.json()) as ApiEnvelope<ContentResponseDTO>;
      if (!res.ok || !json.success) {
        setErrorMessage(json.error?.message ?? "Gagal menghapus konten.");
        return false;
      }
      return true;
    } catch {
      setErrorMessage("Kesalahan jaringan saat menghapus konten.");
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const restoreContent = useCallback(async (id: string): Promise<boolean> => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const res = await fetch(
        `/api/contents/${encodeURIComponent(id)}/restore`,
        {
          method: "POST",
          credentials: "include",
        },
      );
      const json = (await res.json()) as ApiEnvelope<ContentResponseDTO>;
      if (!res.ok || !json.success) {
        setErrorMessage(json.error?.message ?? "Gagal memulihkan konten.");
        return false;
      }
      return true;
    } catch {
      setErrorMessage("Kesalahan jaringan saat memulihkan konten.");
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    isLoading,
    errorMessage,
    paginateContents,
    getContentById,
    createContent,
    updateContent,
    deleteContent,
    restoreContent,
  };
}
