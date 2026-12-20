"use client";

import { useEffect, useState } from "react";
import type { ContentResponseDTO } from "@/modules/content/domain/dto/ContentResponseDTO";
import { useContentApi } from "@/modules/content/presentation/hooks/useContentApi";
import { ContentDetailCard } from "@/sections/content/molecules/ContentDetailCard";

interface ContentDetailViewProps {
  readonly contentId: string;
}

export function ContentDetailView({ contentId }: ContentDetailViewProps) {
  const { getContentById } = useContentApi();
  const [content, setContent] = useState<ContentResponseDTO | null>(null);

  useEffect(() => {
    void getContentById(contentId).then(setContent);
  }, [contentId, getContentById]);

  if (!content) {
    return <p className="text-sm text-slate-500">Memuat detail konten...</p>;
  }

  return <ContentDetailCard content={content} />;
}
