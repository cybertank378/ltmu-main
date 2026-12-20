"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { ContentResponseDTO } from "@/modules/content/domain/dto/ContentResponseDTO";
import { useContentApi } from "@/modules/content/presentation/hooks/useContentApi";
import { ContentFormView } from "@/sections/content/molecules/ContentFormView";

interface EditContentViewProps {
  readonly contentId: string;
}

export function EditContentView({ contentId }: EditContentViewProps) {
  const router = useRouter();
  const { isLoading, getContentById, updateContent } = useContentApi();
  const [content, setContent] = useState<ContentResponseDTO | null>(null);

  useEffect(() => {
    void getContentById(contentId).then(setContent);
  }, [contentId, getContentById]);

  if (!content) {
    return <p className="text-sm text-slate-500">Memuat data konten...</p>;
  }

  return (
    <ContentFormView
      initialData={content}
      isSubmitting={isLoading}
      onCancel={() => router.push("/dashboard/contents")}
      onSubmit={async (payload) => {
        const updated = await updateContent(contentId, payload);
        if (updated) {
          router.push("/dashboard/contents");
        }
      }}
    />
  );
}
