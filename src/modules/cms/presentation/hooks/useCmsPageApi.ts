"use client";

import { useState } from "react";
import type {
  CmsPageResponseDTO,
  UpsertCmsPageInput,
} from "@/modules/cms/domain/dto/CmsPageDTO";

export function useCmsPageApi() {
  const [isLoading, setIsLoading] = useState(false);

  async function savePage(
    input: UpsertCmsPageInput,
  ): Promise<CmsPageResponseDTO | null> {
    setIsLoading(true);
    try {
      const res = await fetch("/api/cms/pages", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const body = (await res.json()) as {
        success?: boolean;
        data?: CmsPageResponseDTO;
      };
      return res.ok && body.success && body.data ? body.data : null;
    } finally {
      setIsLoading(false);
    }
  }

  return { isLoading, savePage };
}
