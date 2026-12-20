"use client";

import { ImagePlus, Trash2 } from "lucide-react";
import Image from "next/image";
import { Button } from "@/shared-ui/components/Button";
import TextField from "@/shared-ui/components/TextField";
import { UploadButton } from "@/shared-ui/components/UploadButton";

interface PosterUploadFieldProps {
  readonly idPrefix: string;
  readonly label: string;
  readonly altPlaceholder: string;
  readonly coverUrl: string;
  readonly coverAlt: string;
  readonly uploadFeedback: {
    readonly ok: boolean;
    readonly text: string;
  } | null;
  readonly onChangeUrl: (url: string) => void;
  readonly onChangeAlt: (alt: string) => void;
  readonly onClearFeedback: () => void;
  readonly onUploadFile: (
    file: File,
    onProgress: (percent: number) => void,
  ) => Promise<void>;
}

export function PosterUploadField({
  idPrefix,
  label,
  altPlaceholder,
  coverUrl,
  coverAlt,
  uploadFeedback,
  onChangeUrl,
  onChangeAlt,
  onClearFeedback,
  onUploadFile,
}: PosterUploadFieldProps) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 sm:flex-row sm:items-center">
      <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white sm:h-24 sm:w-32">
        {coverUrl ? (
          <Image
            src={coverUrl}
            alt={coverAlt || `Preview ${label}`}
            fill
            sizes="128px"
            className="object-contain"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center text-slate-400">
            <ImagePlus size={18} aria-hidden="true" />
            <span className="mt-0.5 text-[10px]">No poster</span>
          </div>
        )}
      </div>

      <input type="hidden" name="coverImageUrl" value={coverUrl} />

      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-bold text-slate-900">{label}</p>
          <div className="flex items-center gap-1.5">
            <UploadButton
              accept="image/jpeg,image/png,image/webp"
              hasImage={Boolean(coverUrl)}
              label={coverUrl ? "Ganti" : "Upload"}
              onUpload={onUploadFile}
            />
            {coverUrl ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                leftIcon={Trash2}
                onClick={() => {
                  onChangeUrl("");
                  onChangeAlt("");
                  onClearFeedback();
                }}
              >
                Hapus
              </Button>
            ) : null}
          </div>
        </div>

        <TextField
          id={`${idPrefix}-cover-alt`}
          name="coverImageAlt"
          placeholder={altPlaceholder}
          value={coverAlt}
          onChange={(e) => onChangeAlt(e.target.value)}
        />

        {uploadFeedback ? (
          <output
            className={`block rounded-md px-2.5 py-1 text-[11px] font-medium ${
              uploadFeedback.ok
                ? "bg-emerald-50 text-emerald-900"
                : "bg-red-50 text-red-700"
            }`}
          >
            {uploadFeedback.text}
          </output>
        ) : null}
      </div>
    </div>
  );
}
