"use client";

import { Camera, CheckCircle2, Image as ImageIcon, X } from "lucide-react";
import { type ChangeEvent, useRef, useState } from "react";
import { Button } from "@/shared-ui/components/Button";
import TextField from "@/shared-ui/components/TextField";

interface UploadApiResponse {
  readonly url?: string;
  readonly error?: string;
}

export interface HeroImageUploadFieldProps {
  readonly imageUrl: string;
  readonly imageAlt: string;
  readonly onChangeImageUrl: (url: string) => void;
  readonly onSuggestImageAlt: (alt: string) => void;
}

function filenameToDescription(filename: string): string {
  return filename
    .replace(/\.[^.]+$/, "")
    .replace(/[-_]+/g, " ")
    .trim();
}

export function HeroImageUploadField({
  imageUrl,
  imageAlt,
  onChangeImageUrl,
  onSuggestImageAlt,
}: HeroImageUploadFieldProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState(false);

  async function handleFileSelect(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    setUploadError(null);
    setUploadSuccess(false);
    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "hero");

      const response = await fetch("/api/upload", {
        method: "POST",
        credentials: "include",
        body: formData,
      });

      const body = (await response.json()) as UploadApiResponse;
      if (!response.ok || !body.url) {
        setUploadError(
          body.error ??
            "Gagal mengunggah gambar. Pastikan format JPG atau PNG (maks. 5 MB).",
        );
        return;
      }

      onChangeImageUrl(body.url);
      setUploadSuccess(true);

      if (!imageAlt.trim()) {
        const suggested = filenameToDescription(file.name);
        if (suggested.length >= 3) {
          onSuggestImageAlt(suggested);
        }
      }
    } catch {
      setUploadError(
        "Koneksi terputus saat mengunggah gambar. Silakan coba lagi.",
      );
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
      <input type="hidden" name="imageUrl" value={imageUrl} />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold text-slate-800">Gambar Banner</p>
          <p className="text-[11px] text-slate-500">
            Pilih foto atau poster (JPG/PNG, maks. 5 MB)
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileSelect}
            className="sr-only"
            aria-label="Pilih gambar banner"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            leftIcon={Camera}
            isLoading={isUploading}
            onClick={() => fileInputRef.current?.click()}
          >
            {isUploading
              ? "Mengunggah..."
              : imageUrl
                ? "Ganti Gambar"
                : "Pilih Gambar"}
          </Button>
          {imageUrl ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              leftIcon={X}
              onClick={() => {
                onChangeImageUrl("");
                setUploadSuccess(false);
              }}
              className="text-rose-700 hover:bg-rose-50"
            >
              Hapus
            </Button>
          ) : null}
        </div>
      </div>

      {imageUrl ? (
        <div className="relative aspect-[16/9] w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-900">
          {/* biome-ignore lint/performance/noImgElement: Dynamic preview for uploaded banner */}
          <img
            src={imageUrl}
            alt={imageAlt || "Pratinjau Gambar Banner"}
            className="h-full w-full object-cover"
          />
        </div>
      ) : (
        <div className="flex aspect-[16/9] w-full flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-white px-4 text-center">
          <ImageIcon size={22} className="text-slate-400" aria-hidden="true" />
          <p className="mt-1.5 text-xs font-medium text-slate-600">
            Belum ada gambar dipilih
          </p>
          <p className="text-[11px] text-slate-400">
            Klik tombol &ldquo;Pilih Gambar&rdquo; di atas untuk mengunggah
          </p>
        </div>
      )}

      {uploadSuccess ? (
        <p className="flex items-center gap-1.5 text-xs font-medium text-emerald-800">
          <CheckCircle2 size={14} aria-hidden="true" />
          <span>Gambar berhasil diunggah dan siap disimpan.</span>
        </p>
      ) : null}

      {uploadError ? (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
        >
          {uploadError}
        </div>
      ) : null}

      <TextField
        id="hero-image-alt"
        name="imageAlt"
        label="Keterangan Singkat Gambar"
        placeholder="Contoh: Kegiatan pelatihan pengurus masjid di Kota Tangerang"
        value={imageAlt}
        onChange={(event) => onSuggestImageAlt(event.target.value)}
        required
      />
    </div>
  );
}
