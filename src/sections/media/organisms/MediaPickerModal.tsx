"use client";

import { type SubmitEvent, useEffect, useState } from "react";
import type { MediaResponseDTO } from "@/modules/media/domain/dto/MediaDTO";
import { useMediaApi } from "@/modules/media/presentation/hooks/useMediaApi";
import { MediaThumbCard } from "@/sections/media/atoms/MediaThumbCard";
import { MediaSearchBar } from "@/sections/media/molecules/MediaSearchBar";
import { Button } from "@/shared-ui/components/Button";
import TextField from "@/shared-ui/components/TextField";

interface MediaPickerModalProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly onConfirmSelect: (media: MediaResponseDTO) => void;
}

export function MediaPickerModal({
  isOpen,
  onClose,
  onConfirmSelect,
}: MediaPickerModalProps) {
  const { isLoading, errorMessage, listMedia, uploadMedia } = useMediaApi();
  const [items, setItems] = useState<readonly MediaResponseDTO[]>([]);
  const [selected, setSelected] = useState<MediaResponseDTO | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [altTextId, setAltTextId] = useState("");
  const [altTextEn, setAltTextEn] = useState("");

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    let active = true;
    void listMedia().then((loaded) => {
      if (active) {
        setItems(loaded);
      }
    });
    return () => {
      active = false;
    };
  }, [isOpen, listMedia]);

  if (!isOpen) {
    return null;
  }

  async function handleSearch(keyword: string) {
    const loaded = await listMedia(keyword);
    setItems(loaded);
  }

  async function handleUpload(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) {
      return;
    }
    const created = await uploadMedia({ file, altTextId, altTextEn });
    if (created) {
      setItems((prev) => [created, ...prev]);
      setSelected(created);
      setFile(null);
      setAltTextId("");
      setAltTextEn("");
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pustaka Media CMS"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
    >
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 className="text-lg font-bold text-slate-900">
            Pustaka Media (Auto-WebP)
          </h2>
          <Button type="button" variant="ghost" onClick={onClose}>
            Tutup
          </Button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          <form
            onSubmit={handleUpload}
            className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 md:grid-cols-3"
          >
            <TextField
              id="media-upload-file"
              label="Pilih Berkas (Maks 5MB)"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif,application/pdf"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
            <TextField
              id="media-alt-id"
              label="Alt Text (Indonesia)"
              value={altTextId}
              onChange={(e) => setAltTextId(e.target.value)}
              placeholder="Deskripsi gambar (ID)"
            />
            <TextField
              id="media-alt-en"
              label="Alt Text (English)"
              value={altTextEn}
              onChange={(e) => setAltTextEn(e.target.value)}
              placeholder="Image description (EN)"
            />
            <div className="md:col-span-3 flex justify-end">
              <Button type="submit" isLoading={isLoading} disabled={!file}>
                Unggah &amp; Konversi WebP
              </Button>
            </div>
          </form>

          <MediaSearchBar isLoading={isLoading} onSearch={handleSearch} />

          {errorMessage ? (
            <output className="block rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-800">
              {errorMessage}
            </output>
          ) : null}

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {items.map((media) => (
              <MediaThumbCard
                key={media.id}
                media={media}
                isSelected={selected?.id === media.id}
                onSelect={setSelected}
              />
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-200 px-6 py-4">
          <Button type="button" variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button
            type="button"
            disabled={!selected}
            onClick={() => {
              if (selected) {
                onConfirmSelect(selected);
                onClose();
              }
            }}
          >
            Gunakan Media Terpilih
          </Button>
        </div>
      </div>
    </div>
  );
}
