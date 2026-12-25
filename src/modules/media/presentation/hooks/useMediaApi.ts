"use client";

import { useState } from "react";
import type { MediaResponseDTO } from "@/modules/media/domain/dto/MediaDTO";

export type UploadImageResult =
  | { readonly ok: true; readonly url: string }
  | { readonly ok: false; readonly error: string };

export function useMediaApi() {
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function uploadImage(params: {
    readonly file: File;
    readonly folder: string;
    readonly onProgress?: (percent: number) => void;
  }): Promise<UploadImageResult> {
    setIsLoading(true);
    setErrorMessage(null);
    params.onProgress?.(20);
    try {
      const formData = new FormData();
      formData.append("file", params.file);
      formData.append("folder", params.folder);

      const response = await fetch("/api/upload", {
        method: "POST",
        credentials: "include",
        body: formData,
      });
      params.onProgress?.(80);

      const payload = (await response.json().catch(() => ({}))) as {
        readonly url?: string;
        readonly error?: string;
      };

      if (!response.ok || !payload.url) {
        const message = payload.error ?? "Gagal mengunggah gambar WebP.";
        setErrorMessage(message);
        return { ok: false, error: message };
      }

      params.onProgress?.(100);
      return { ok: true, url: payload.url };
    } catch {
      const message = "Terjadi kesalahan jaringan saat mengunggah gambar.";
      setErrorMessage(message);
      return { ok: false, error: message };
    } finally {
      setIsLoading(false);
    }
  }

  async function listMedia(
    search?: string,
  ): Promise<readonly MediaResponseDTO[]> {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const qs = search ? `?search=${encodeURIComponent(search)}` : "";
      const res = await fetch(`/api/cms/media${qs}`, {
        credentials: "include",
      });
      const body = (await res.json()) as {
        success?: boolean;
        data?: MediaResponseDTO[];
      };
      return res.ok && body.success && body.data ? body.data : [];
    } catch {
      setErrorMessage("Gagal memuat pustaka media.");
      return [];
    } finally {
      setIsLoading(false);
    }
  }

  async function uploadMedia(params: {
    readonly file: File;
    readonly altTextId: string;
    readonly altTextEn: string;
  }): Promise<MediaResponseDTO | null> {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const formData = new FormData();
      formData.append("file", params.file);
      formData.append("altTextId", params.altTextId);
      formData.append("altTextEn", params.altTextEn);

      const res = await fetch("/api/cms/media", {
        method: "POST",
        credentials: "include",
        body: formData,
      });
      const body = (await res.json()) as {
        success?: boolean;
        data?: MediaResponseDTO;
        error?: { message?: string };
      };
      if (!res.ok || !body.success || !body.data) {
        setErrorMessage(body.error?.message ?? "Gagal mengunggah media.");
        return null;
      }
      return body.data;
    } catch {
      setErrorMessage("Terjadi kesalahan jaringan saat mengunggah media.");
      return null;
    } finally {
      setIsLoading(false);
    }
  }

  return { isLoading, errorMessage, listMedia, uploadMedia, uploadImage };
}
