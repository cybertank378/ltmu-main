"use client";

import { Check, Search, Upload, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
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

export function MediaLibraryModal({
  folder = "posts",
  onSelect,
  onClose,
}: MediaLibraryModalProps) {
  const [items, setItems] = useState<readonly MediaItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [altText, setAltText] = useState("");
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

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
              alt: row.altTextId || row.fileName,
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

  async function handleFileUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const resolvedAlt = altText.trim();
    if (resolvedAlt.length < 3) {
      setFeedback("Alt Text minimal 3 karakter wajib diisi sebelum unggah.");
      return;
    }

    setUploading(true);
    setFeedback(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", folder);

      const res = await fetch("/api/upload", {
        method: "POST",
        credentials: "include",
        body: fd,
      });
      const data = (await res.json()) as {
        url?: string;
        error?: string;
      };

      if (!res.ok || !data.url) {
        setFeedback(data.error ?? "Gagal mengunggah gambar WebP.");
        return;
      }

      const uploadedItem: MediaItem = {
        id: `local-${Date.now()}`,
        url: data.url,
        alt: resolvedAlt,
        fileName: file.name,
      };
      setItems((prev) => [uploadedItem, ...prev]);
      setFeedback("Gambar berhasil dikonversi ke WebP dan ditambahkan.");
    } catch {
      setFeedback("Terjadi kesalahan jaringan saat mengunggah.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Media Library LTMNU"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
    >
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
              Media Library (WebP Otomatis)
            </p>
            <h2 className="text-base font-bold text-slate-950">
              Unggah atau Pilih Gambar
            </h2>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-label="Tutup Media Library"
            onClick={onClose}
          >
            <X size={18} />
          </Button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2">
            <TextField
              id="media-lib-alt"
              label="Alt Text Gambar (Wajib untuk SEO & Aksesibilitas)"
              placeholder="Contoh: Pelatihan Takmir Masjid Kecamatan Cipondoh"
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
            />
            <TextField
              id="media-lib-file"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              label="Unggah Gambar Baru (Maks 5 MB)"
              leftIcon={Upload}
              disabled={uploading}
              onChange={(e) => void handleFileUpload(e)}
            />
            {feedback ? (
              <p className="sm:col-span-2 text-xs font-medium text-emerald-800">
                {feedback}
              </p>
            ) : null}
          </div>

          <TextField
            id="media-lib-search"
            label="Cari Media"
            placeholder="Cari nama file atau alt text..."
            leftIcon={Search}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />

          {filteredItems.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-xs text-slate-500">
              Belum ada media yang cocok. Unggah gambar baru di atas.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {filteredItems.map((item) => (
                <article
                  key={item.id}
                  className="overflow-hidden rounded-xl border border-slate-200 bg-white"
                >
                  <div className="relative h-28 w-full bg-slate-100">
                    <Image
                      src={item.url}
                      alt={item.alt}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  </div>
                  <div className="space-y-2 p-2.5">
                    <p className="truncate text-xs font-medium text-slate-800">
                      {item.alt}
                    </p>
                    <Button
                      type="button"
                      size="sm"
                      fullWidth
                      leftIcon={Check}
                      onClick={() => {
                        onSelect({ url: item.url, alt: item.alt });
                        onClose();
                      }}
                    >
                      Pilih
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
