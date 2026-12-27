"use client";

import { RotateCcw } from "lucide-react";
import { type FormEvent, useState } from "react";
import { useContentApi } from "@/modules/cms/presentation/hooks/useContentApi";
import { Button } from "@/shared-ui/components/Button";
import TextField from "@/shared-ui/components/TextField";

export interface ContentRestorePanelProps {
  readonly onRestored?: () => void;
}

export function ContentRestorePanel({ onRestored }: ContentRestorePanelProps) {
  const { isLoading, errorMessage, restoreContent } = useContentApi();
  const [contentId, setContentId] = useState("");
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  async function handleRestore(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const id = contentId.trim();
    if (!id) {
      return;
    }
    setSuccessMessage(null);
    const ok = await restoreContent(id);
    if (ok) {
      setSuccessMessage(`Konten #${id} berhasil dipulihkan dari Sampah.`);
      setContentId("");
      onRestored?.();
    }
  }

  return (
    <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <h2 className="font-serif text-base font-bold text-slate-950">
        Pulihkan Konten Terhapus (Trash / Restore)
      </h2>
      <p className="mt-0.5 text-xs text-slate-500">
        Masukkan ID konten yang sebelumnya dihapus (soft-delete) untuk
        mengembalikannya ke daftar aktif.
      </p>
      <form
        onSubmit={handleRestore}
        className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end"
      >
        <div className="flex-1">
          <TextField
            id="restore-content-id"
            name="contentId"
            label="ID Konten"
            placeholder="Masukkan ID konten..."
            value={contentId}
            onChange={(e) => setContentId(e.target.value)}
            required
          />
        </div>
        <Button
          type="submit"
          variant="outline"
          leftIcon={RotateCcw}
          isLoading={isLoading}
        >
          Pulihkan Konten
        </Button>
      </form>
      {errorMessage ? (
        <output className="mt-3 block rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
          {errorMessage}
        </output>
      ) : null}
      {successMessage ? (
        <output className="mt-3 block rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-900">
          {successMessage}
        </output>
      ) : null}
    </section>
  );
}
