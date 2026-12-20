"use client";

import { useRouter } from "next/navigation";
import { useContentApi } from "@/modules/content/presentation/hooks/useContentApi";
import { ContentFormView } from "@/sections/content/molecules/ContentFormView";

export function CreateContentView() {
  const router = useRouter();
  const { isLoading, createContent } = useContentApi();

  return (
    <ContentFormView
      isSubmitting={isLoading}
      onCancel={() => router.push("/dashboard/contents")}
      onSubmit={async (payload) => {
        const created = await createContent(payload);
        if (created) {
          router.push("/dashboard/contents");
        }
      }}
    />
  );
}
