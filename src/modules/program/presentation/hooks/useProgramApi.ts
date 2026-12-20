"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  deleteActivityScheduleAction,
  deletePriorityProgramAction,
  type ProgramActionState,
  upsertActivityScheduleAction,
  upsertPriorityProgramAction,
} from "@/modules/program/presentation/actions/ProgramActions";

export interface UploadPosterResult {
  readonly ok: boolean;
  readonly url?: string;
  readonly errorMessage?: string;
}

const INITIAL_ACTION_STATE: ProgramActionState = { ok: false, message: null };

export function useProgramApi() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  async function saveProgram(formData: FormData): Promise<ProgramActionState> {
    setIsLoading(true);
    try {
      const result = await upsertPriorityProgramAction(
        INITIAL_ACTION_STATE,
        formData,
      );
      if (result.ok) {
        router.refresh();
      }
      return result;
    } finally {
      setIsLoading(false);
    }
  }

  async function removeProgram(id: string): Promise<void> {
    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append("id", id);
      await deletePriorityProgramAction(formData);
      router.refresh();
    } finally {
      setIsLoading(false);
    }
  }

  async function saveSchedule(formData: FormData): Promise<ProgramActionState> {
    setIsLoading(true);
    try {
      const result = await upsertActivityScheduleAction(
        INITIAL_ACTION_STATE,
        formData,
      );
      if (result.ok) {
        router.refresh();
      }
      return result;
    } finally {
      setIsLoading(false);
    }
  }

  async function removeSchedule(id: string): Promise<void> {
    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append("id", id);
      await deleteActivityScheduleAction(formData);
      router.refresh();
    } finally {
      setIsLoading(false);
    }
  }

  async function uploadPoster(
    file: File,
    folder: "programs" | "schedules",
    onProgress: (percent: number) => void,
  ): Promise<UploadPosterResult> {
    onProgress(20);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);

      const response = await fetch("/api/upload", {
        method: "POST",
        credentials: "include",
        body: formData,
      });
      onProgress(85);

      const data = (await response.json().catch(() => ({}))) as {
        readonly url?: string;
        readonly error?: string;
      };

      if (!response.ok || !data.url) {
        return {
          ok: false,
          errorMessage:
            data.error ??
            "Gagal mengunggah gambar. Pastikan format JPG/PNG/WebP maks. 5 MB.",
        };
      }

      onProgress(100);
      return { ok: true, url: data.url };
    } catch {
      return {
        ok: false,
        errorMessage: "Tidak dapat terhubung ke layanan upload gambar.",
      };
    }
  }

  return {
    isLoading,
    saveProgram,
    removeProgram,
    saveSchedule,
    removeSchedule,
    uploadPoster,
  };
}
