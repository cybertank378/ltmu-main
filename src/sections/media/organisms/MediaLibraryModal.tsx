"use client";

import { Check, ImagePlus, Search, Sparkles, Upload, X } from "lucide-react";
import Image from "next/image";
import { type DragEvent, useEffect, useMemo, useRef, useState } from "react";
import { useMediaApi } from "@/modules/media/presentation/hooks/useMediaApi";
import { Button } from "@/shared-ui/components/Button";
import TextField from "@/shared-ui/components/TextField";

export interface SelectedMediaAsset {
  readonly url: string;
  readonly alt: string;
}

interface MediaItem {
  readonly id: string;
  readonly url: string;
  readonly alt: string;
  readonly fileName: string;
}

interface MediaLibraryModalProps {
  readonly folder?: string;
  readonly onSelect: (asset: SelectedMediaAsset) => void;
  readonly onClose: () => void;
}

function buildFallbackAlt(fileName: string): string {
  const withoutExt = fileName.replace(/\.[^.]+$/, "");
  const readable = withoutExt
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return readable.length > 0 ? readable : "Gambar LTMNU Kota Tangerang";
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function MediaLibraryModal({
  folder = "posts",
  onSelect,
  onClose,
}: MediaLibraryModalProps) {
  const { uploadImage } = useMediaApi();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [items, setItems] = useState<readonly MediaItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [altText, setAltText] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState<{
    readonly text: string;
    readonly isError: boolean;
  } | null>(null);

  useEffect(() => {
    let active = true;
    async function loadExistingMedia() {
      try {
        const res = await fetch("/api/cms/media?limit=30", {
          credentials: "include",
        });
        if (!res.ok) {
          return;
        }
        const json = (await res.json()) as {
          data?: {
            items?: ReadonlyArray<{
              id: string;
              publicUrl: string;
              altTextId?: string;
              fileName: string;
            }>;
          };
        };
        if (active && json.data?.items) {
          setItems(
            json.data.items.map((row) => ({
              id: row.id,
              url: row.publicUrl,
              alt: row.altTextId || buildFallbackAlt(row.fileName),
              fileName: row.fileName,
            })),
          );
        }
      } catch {
        // Ignore if media list endpoint is unavailable
      }
    }
    void loadExistingMedia();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      return items;
    }
    return items.filter(
      (item) =>
        item.fileName.toLowerCase().includes(q) ||
        item.alt.toLowerCase().includes(q),
    );
  }, [items, searchQuery]);

  function applySelectedFile(file: File | null) {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    if (!file) {
      setSelectedFile(null);
      setPreviewUrl(null);
      return;
    }
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setFeedback(null);
  }

  function handleDrop(event: DragEvent<HTMLButtonElement>) {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0] ?? null;
    if (file) {
      applySelectedFile(file);
    }
  }

  async function handleUpload(insertImmediately: boolean) {
    if (!selectedFile) {
      setFeedback({
        text: "Pilih file gambar JPG, PNG, atau WebP terlebih dahulu.",
        isError: true,
      });
      return;
    }

    const resolvedAlt = altText.trim() || buildFallbackAlt(selectedFile.name);

    setUploading(true);
    setFeedback(null);
    try {
      const result = await uploadImage({
        file: selectedFile,
        folder,
      });
      if (!result.ok) {
        setFeedback({ text: result.error, isError: true });
        return;
      }

      const uploadedItem: MediaItem = {
        id: `local-${Date.now()}`,
        url: result.url,
        alt: resolvedAlt,
        fileName: selectedFile.name,
      };
      setItems((prev) => [uploadedItem, ...prev]);

      if (insertImmediately) {
        onSelect({ url: uploadedItem.url, alt: uploadedItem.alt });
        onClose();
        return;
      }

      applySelectedFile(null);
      setAltText("");
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      setFeedback({
        text: "Gambar berhasil dikonversi ke WebP dan ditambahkan ke library.",
        isError: false,
      });
    } catch {
      setFeedback({
        text: "Terjadi kesalahan jaringan saat mengunggah gambar.",
        isError: true,
      });
    } finally {
      setUploading(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Media Library LTMNU"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
    >
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-emerald-900/15 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-emerald-100 bg-gradient-to-r from-[#0a472c] via-[#0f5c3a] to-[#157a4e] px-6 py-4 text-white">
          <div className="space-y-0.5">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-widest text-[#f3d87a] uppercase">
              <Sparkles size={12} aria-hidden="true" />
              <span>Media Library · WebP Otomatis</span>
            </p>
            <h2 className="text-base font-bold tracking-tight">
              Unggah atau Pilih Gambar
            </h2>
          </div>
          <button
            type="button"
            aria-label="Tutup Media Library"
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-white/20 bg-white/10 text-white transition hover:bg-white/20"
          >
            <X size={17} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto bg-slate-50/60 p-5 sm:p-6">
          {/* Upload Panel */}
          <div className="rounded-2xl border border-emerald-200/80 bg-white p-4 shadow-xs sm:p-5">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => applySelectedFile(e.target.files?.[0] ?? null)}
            />

            {!selectedFile ? (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-7 text-center transition ${
                  isDragging
                    ? "border-emerald-600 bg-emerald-50"
                    : "border-emerald-200 bg-[#f4f7f2] hover:border-emerald-500 hover:bg-emerald-50/60"
                }`}
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-[#0f5c3a]">
                  <ImagePlus size={22} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    Klik untuk pilih gambar atau tarik &amp; lepas di sini
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Format JPG, PNG, atau WebP (maks. 5 MB) · otomatis
                    dikompresi ke WebP
                  </p>
                </div>
              </button>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-center">
                <div className="relative h-36 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 sm:col-span-5">
                  {previewUrl ? (
                    <Image
                      src={previewUrl}
                      alt={altText || selectedFile.name}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  ) : null}
                  <button
                    type="button"
                    aria-label="Hapus pilihan gambar"
                    onClick={() => {
                      applySelectedFile(null);
                      if (fileInputRef.current) {
                        fileInputRef.current.value = "";
                      }
                    }}
                    className="absolute top-2 right-2 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-slate-950/75 text-white transition hover:bg-red-600"
                  >
                    <X size={14} />
                  </button>
                </div>

                <div className="space-y-3 sm:col-span-7">
                  <div className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-1.5 text-xs">
                    <span className="truncate font-semibold text-slate-800">
                      {selectedFile.name}
                    </span>
                    <span className="shrink-0 font-mono text-[11px] text-slate-500">
                      {formatFileSize(selectedFile.size)}
                    </span>
                  </div>

                  <TextField
                    id="media-lib-alt"
                    label="Alt Text Gambar (Opsional)"
                    placeholder="Kosongkan untuk otomatis memakai nama file"
                    value={altText}
                    onChange={(e) => setAltText(e.target.value)}
                  />

                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    <Button
                      type="button"
                      size="sm"
                      leftIcon={Check}
                      isLoading={uploading}
                      disabled={uploading}
                      onClick={() => void handleUpload(true)}
                    >
                      Unggah &amp; Sisipkan
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      leftIcon={Upload}
                      disabled={uploading}
                      onClick={() => void handleUpload(false)}
                    >
                      Simpan ke Library
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      disabled={uploading}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      Ganti
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {feedback ? (
              <p
                role={feedback.isError ? "alert" : undefined}
                className={`mt-3 rounded-lg border px-3 py-2 text-xs font-medium ${
                  feedback.isError
                    ? "border-red-200 bg-red-50 text-red-700"
                    : "border-emerald-200 bg-emerald-50 text-emerald-800"
                }`}
              >
                {feedback.text}
              </p>
            ) : null}
          </div>

          {/* Existing Media Section */}
          <div className="space-y-3">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <p className="text-xs font-bold tracking-wider text-slate-700 uppercase">
                Pilih dari Library ({filteredItems.length})
              </p>
              <div className="w-full sm:w-64">
                <TextField
                  id="media-lib-search"
                  label="Cari Media"
                  placeholder="Cari nama file atau alt text..."
                  leftIcon={Search}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            {filteredItems.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-500">
                Belum ada media yang cocok. Unggah gambar baru melalui area di
                atas.
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {filteredItems.map((item) => (
                  <article
                    key={item.id}
                    className="group overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:border-emerald-400 hover:shadow-sm"
                  >
                    <div className="relative h-28 w-full bg-slate-100">
                      <Image
                        src={item.url}
                        alt={item.alt}
                        fill
                        unoptimized
                        className="object-cover transition duration-200 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="space-y-2 p-2.5">
                      <p
                        title={item.alt}
                        className="truncate text-xs font-medium text-slate-800"
                      >
                        {item.alt}
                      </p>
                      <Button
                        type="button"
                        size="sm"
                        fullWidth
                        variant="outline"
                        leftIcon={Check}
                        onClick={() => {
                          onSelect({ url: item.url, alt: item.alt });
                          onClose();
                        }}
                      >
                        Pilih &amp; Sisipkan
                      </Button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
