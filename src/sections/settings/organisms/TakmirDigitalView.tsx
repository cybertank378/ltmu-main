"use client";

import { useActionState, useState } from "react";
import {
  type CmsActionState,
  updateTakmirDigitalSectionAction,
} from "@/modules/cms/presentation/actions/CmsCoreActions";
import { useMediaApi } from "@/modules/media/presentation/hooks/useMediaApi";
import type { TakmirDigitalSectionRecord } from "@/modules/settings/domain/interfaces/TakmirDigitalSectionInterfaces";
import { SettingsDetailField } from "@/sections/settings/atoms/SettingsDetailField";
import { TakmirDigitalFormView } from "@/sections/settings/molecules/TakmirDigitalFormView";

const INITIAL_STATE: CmsActionState = { ok: false, message: null };

interface TakmirDigitalViewProps {
  readonly section: TakmirDigitalSectionRecord | null;
}

export function TakmirDigitalView({ section }: TakmirDigitalViewProps) {
  const { uploadImage } = useMediaApi();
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
    const result = await uploadImage({
      file,
      folder: "takmir-digital",
      onProgress,
    });
    if (!result.ok) {
      setUploadFeedback({
        ok: false,
        text: result.error,
      });
      return;
    }
    setImageUrl(result.url);
    setUploadFeedback({
      ok: true,
      text: "Ilustrasi berhasil diunggah dan dikonversi ke WebP.",
    });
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
