"use client";

import { useActionState, useState } from "react";
import {
  type CmsActionState,
  updateTakmirDigitalSectionAction,
} from "@/modules/cms/presentation/actions/CmsCoreActions";
import type { TakmirDigitalSectionRecord } from "@/modules/settings/domain/interfaces/TakmirDigitalSectionInterfaces";
import { SettingsDetailField } from "@/sections/settings/atoms/SettingsDetailField";
import { TakmirDigitalFormView } from "@/sections/settings/molecules/TakmirDigitalFormView";

const INITIAL_STATE: CmsActionState = { ok: false, message: null };

interface TakmirDigitalViewProps {
  readonly section: TakmirDigitalSectionRecord | null;
}

export function TakmirDigitalView({ section }: TakmirDigitalViewProps) {
  const [state, formAction, isPending] = useActionState(
    updateTakmirDigitalSectionAction,
    INITIAL_STATE,
  );

  const [imageUrl, setImageUrl] = useState(section?.imageUrl ?? "");
  const [imageAlt, setImageAlt] = useState(section?.imageAlt ?? "");
  const [isPublished, setIsPublished] = useState(
    section?.isPublished === false ? "false" : "true",
  );
  const [uploadFeedback, setUploadFeedback] = useState<{
    readonly ok: boolean;
    readonly text: string;
  } | null>(null);

  async function handleUploadFile(
    file: File,
    onProgress: (percent: number) => void,
  ): Promise<void> {
    setUploadFeedback(null);
    onProgress(20);
    const body = new FormData();
    body.append("file", file);
    body.append("folder", "takmir-digital");

    try {
      const response = await fetch("/api/upload", {
        method: "POST",
        credentials: "include",
        body,
      });
      onProgress(80);
      const payload = (await response.json()) as {
        readonly url?: string;
        readonly error?: string;
      };
      if (!response.ok || !payload.url) {
        setUploadFeedback({
          ok: false,
          text: payload.error ?? "Gagal mengunggah ilustrasi.",
        });
        return;
      }
      setImageUrl(payload.url);
      onProgress(100);
      setUploadFeedback({
        ok: true,
        text: "Ilustrasi berhasil diunggah dan dikonversi ke WebP.",
      });
    } catch {
      setUploadFeedback({
        ok: false,
        text: "Terjadi gangguan jaringan saat mengunggah gambar.",
      });
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <SettingsDetailField
          label="Status Publikasi"
          value={
            isPublished === "true"
              ? "Dipublikasikan di Serambi"
              : "Draft (Disembunyikan)"
          }
        />
        <SettingsDetailField
          label="Posisi Ilustrasi"
          value="Sebelah Kiri (Desktop)"
        />
        <SettingsDetailField
          label="Link Tombol Utama"
          value={
            section?.ctaHref ?? "https://takmirdigital.ltmnukotatangerang.com"
          }
        />
      </div>

      <TakmirDigitalFormView
        section={section}
        imageUrl={imageUrl}
        imageAlt={imageAlt}
        isPublished={isPublished}
        uploadFeedback={uploadFeedback}
        isPending={isPending}
        stateMessage={state.message}
        stateOk={state.ok}
        formAction={formAction}
        onChangeImageUrl={setImageUrl}
        onChangeImageAlt={setImageAlt}
        onChangePublished={setIsPublished}
        onClearUploadFeedback={() => setUploadFeedback(null)}
        onUploadFile={handleUploadFile}
      />
    </div>
  );
}
