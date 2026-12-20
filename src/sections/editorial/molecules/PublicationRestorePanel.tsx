"use client";

import { RefreshCw, RotateCcw, Trash2 } from "lucide-react";
import { type FormEvent, useEffect, useState } from "react";
import type { PublicationResponseDTO } from "@/modules/publications/domain/dto/PublicationDTO";
import { usePublicationsApi } from "@/modules/publications/presentation/hooks/usePublicationsApi";
import { Button } from "@/shared-ui/components/Button";
import TextField from "@/shared-ui/components/TextField";

export function PublicationRestorePanel() {
  const { isLoading, errorMessage, restorePublication } = usePublicationsApi();
  const [publicationId, setPublicationId] = useState("");
  const [trashedItems, setTrashedItems] = useState<
    readonly PublicationResponseDTO[]
  >([]);
  const [reloadTick, setReloadTick] = useState(0);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    void reloadTick;
    let active = true;
    async function load() {
      const response = await fetch(
        "/api/publications?includeDeleted=true&limit=50",
        { credentials: "include" },
      );
      const body = (await response.json().catch(() => ({}))) as {
        readonly success?: boolean;
        readonly data?: readonly PublicationResponseDTO[];
      };
      if (active && response.ok && body.success && Array.isArray(body.data)) {
        setTrashedItems(body.data.filter((item) => item.deletedAt !== null));
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [reloadTick]);

  function reloadTrashed() {
    setReloadTick((prev) => prev + 1);
  }

  async function handleRestoreById(id: string) {
    setSuccessMessage(null);
    const ok = await restorePublication(id);
    if (ok) {
      setSuccessMessage(`Publikasi #${id} berhasil dipulihkan.`);
      setPublicationId("");
      reloadTrashed();
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const id = publicationId.trim();
    if (!id) {
      return;
    }
    await handleRestoreById(id);
  }

  return (
    <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-amber-200 bg-amber-50 text-amber-800">
            <Trash2 size={16} aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-serif text-base font-bold text-slate-950">
              Sampah &amp; Pemulihan Publikasi ({trashedItems.length})
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Pulihkan publikasi yang terhapus (soft-delete) tanpa akses
              database langsung.
            </p>
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          leftIcon={RefreshCw}
          isLoading={isLoading}
          onClick={reloadTrashed}
        >
          Muat Ulang
        </Button>
      </div>

      {trashedItems.length > 0 ? (
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
          {trashedItems.map((item) => (
            <li
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs"
            >
              <div className="min-w-0">
                <p className="truncate font-semibold text-slate-900">
                  {item.title}
                </p>
                <p className="text-[11px] text-slate-500">
                  ID: <code>{item.id}</code> · {item.category}
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                leftIcon={RotateCcw}
                isLoading={isLoading}
                onClick={() => void handleRestoreById(item.id)}
              >
                Pulihkan
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-500">
          Tidak ada publikasi di kotak sampah saat ini.
        </p>
      )}

      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-end"
      >
        <div className="flex-1">
          <TextField
            id="restore-pub-id"
            name="publicationId"
            label="Atau Pulihkan dengan ID Publikasi"
            placeholder="Masukkan ID publikasi..."
            value={publicationId}
            onChange={(e) => setPublicationId(e.target.value)}
            required
          />
        </div>
        <Button
          type="submit"
          variant="outline"
          leftIcon={RotateCcw}
          isLoading={isLoading}
        >
          Pulihkan Publikasi
        </Button>
      </form>

      {errorMessage ? (
        <output className="block rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
          {errorMessage}
        </output>
      ) : null}
      {successMessage ? (
        <output className="block rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-900">
          {successMessage}
        </output>
      ) : null}
    </section>
  );
}
