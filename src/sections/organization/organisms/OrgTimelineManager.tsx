"use client";

import { Milestone, Plus, RotateCcw, Save } from "lucide-react";
import { useActionState, useRef, useState } from "react";
import {
  type CmsActionState,
  upsertOrganizationTimelineAction,
} from "@/modules/cms/presentation/actions/CmsCoreActions";
import type { OrganizationTimelineRecord } from "@/modules/organization/domain/interfaces/OrganizationTimelineInterfaces";
import { OrgTimelineAdminCard } from "@/sections/organization/atoms/OrgTimelineAdminCard";
import { Button } from "@/shared-ui/components/Button";
import SelectField from "@/shared-ui/components/SelectField";
import TextAreaField from "@/shared-ui/components/TextAreaField";
import TextField from "@/shared-ui/components/TextField";

const INITIAL_STATE: CmsActionState = { ok: false, message: null };

const STATUS_OPTIONS = [
  { value: "true", label: "Tampilkan di Website" },
  { value: "false", label: "Simpan sebagai Draft" },
] as const;

interface TimelineDraft {
  readonly id: string;
  readonly yearLabel: string;
  readonly title: string;
  readonly description: string;
  readonly sortOrder: string;
  readonly isActive: string;
}

const EMPTY_DRAFT: TimelineDraft = {
  id: "",
  yearLabel: "",
  title: "",
  description: "",
  sortOrder: "0",
  isActive: "true",
};

interface OrgTimelineManagerProps {
  readonly items: readonly OrganizationTimelineRecord[];
}

export function OrgTimelineManager({ items }: OrgTimelineManagerProps) {
  const formRef = useRef<HTMLElement | null>(null);
  const [draft, setDraft] = useState<TimelineDraft>(EMPTY_DRAFT);
  const [state, formAction, isPending] = useActionState(
    upsertOrganizationTimelineAction,
    INITIAL_STATE,
  );

  const isEditing = draft.id.length > 0;
  const activeCount = items.filter((item) => item.isActive).length;

  function handleSelectEdit(item: OrganizationTimelineRecord) {
    setDraft({
      id: item.id,
      yearLabel: item.yearLabel,
      title: item.title,
      description: item.description,
      sortOrder: String(item.sortOrder),
      isActive: item.isActive ? "true" : "false",
    });
    formRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  function handleReset() {
    setDraft({
      ...EMPTY_DRAFT,
      sortOrder: String(items.length),
    });
  }

  return (
    <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
      {/* Left: Compact Form (5 cols) */}
      <section
        ref={formRef}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs xl:sticky xl:top-6 xl:col-span-5"
      >
        <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
          <div>
            <h2 className="font-serif text-base font-bold text-slate-950">
              {isEditing ? "Edit Tahap Sejarah" : "Tambah Tahap Sejarah"}
            </h2>
            <p className="text-xs text-slate-500">
              Isi tahun, judul singkat, dan penjelasan perjalanan organisasi.
            </p>
          </div>
          {isEditing ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              leftIcon={RotateCcw}
              onClick={handleReset}
            >
              Batal
            </Button>
          ) : null}
        </div>

        <form action={formAction} className="mt-4 space-y-3.5">
          <input type="hidden" name="id" value={draft.id} />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
            <div className="sm:col-span-5">
              <TextField
                id="timeline-year"
                name="yearLabel"
                label="Tahun / Periode"
                placeholder="Contoh: 1926 atau Kini"
                value={draft.yearLabel}
                onChange={(event) =>
                  setDraft((prev) => ({
                    ...prev,
                    yearLabel: event.target.value,
                  }))
                }
                required
              />
            </div>
            <div className="sm:col-span-7">
              <TextField
                id="timeline-title"
                name="title"
                label="Judul Tahap"
                placeholder="Contoh: Perubahan Menjadi LTMNU"
                value={draft.title}
                onChange={(event) =>
                  setDraft((prev) => ({ ...prev, title: event.target.value }))
                }
                required
              />
            </div>
          </div>

          <TextAreaField
            id="timeline-description"
            name="description"
            label="Penjelasan Singkat"
            placeholder="Jelaskan peristiwa penting atau perkembangan lembaga pada periode ini..."
            rows={4}
            value={draft.description}
            onChange={(event) =>
              setDraft((prev) => ({
                ...prev,
                description: event.target.value,
              }))
            }
            required
          />

          <div className="grid grid-cols-2 gap-3">
            <TextField
              id="timeline-sort"
              name="sortOrder"
              type="number"
              label="Urutan"
              value={draft.sortOrder}
              onChange={(event) =>
                setDraft((prev) => ({
                  ...prev,
                  sortOrder: event.target.value,
                }))
              }
            />
            <SelectField
              id="timeline-active"
              name="isActive"
              label="Status"
              value={draft.isActive}
              onChange={(event) =>
                setDraft((prev) => ({ ...prev, isActive: event.target.value }))
              }
              options={STATUS_OPTIONS}
            />
          </div>

          {state.message ? (
            <output
              className={`block rounded-lg px-3 py-2 text-xs font-semibold ${
                state.ok
                  ? "border border-emerald-200 bg-emerald-50 text-emerald-900"
                  : "border border-red-200 bg-red-50 text-red-700"
              }`}
            >
              {state.message}
            </output>
          ) : null}

          <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-3.5">
            {isEditing ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleReset}
              >
                Reset
              </Button>
            ) : null}
            <Button
              type="submit"
              fullWidth={!isEditing}
              leftIcon={isEditing ? Save : Plus}
              isLoading={isPending}
            >
              {isEditing ? "Simpan Perubahan" : "Simpan Tahap Sejarah"}
            </Button>
          </div>
        </form>
      </section>

      {/* Right: Registered Timeline Items (7 cols) */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs xl:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-ltmnu-200 bg-ltmnu-50 text-ltmnu-800">
              <Milestone size={17} aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-serif text-base font-bold text-slate-950">
                Daftar Tahap Sejarah ({items.length})
              </h2>
              <p className="text-xs text-slate-500">
                {activeCount} tahap tampil berurutan di halaman Serambi sebelum
                Program Strategis.
              </p>
            </div>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-8 text-center">
            <p className="text-sm font-semibold text-slate-800">
              Belum ada data tahap sejarah khusus di database
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Saat ini halaman Serambi menampilkan 5 tahap sejarah bawaan (1926,
              1971, 2004, 2010, Kini). Tambahkan data di samping untuk
              mengelolanya secara kustom.
            </p>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {items.map((item) => (
              <OrgTimelineAdminCard
                key={item.id}
                item={item}
                isEditing={draft.id === item.id}
                onEdit={handleSelectEdit}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
