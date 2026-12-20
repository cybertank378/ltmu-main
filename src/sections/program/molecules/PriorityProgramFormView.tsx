"use client";

import { Plus } from "lucide-react";
import type { FormEvent } from "react";
import { KOTA_TANGERANG_DISTRICTS } from "@/core/constants/tangerang-districts";
import type { PriorityProgramRecord } from "@/modules/program/domain/interfaces/PriorityProgramInterfaces";
import { PosterUploadField } from "@/sections/program/molecules/PosterUploadField";
import { Button } from "@/shared-ui/components/Button";
import SelectField from "@/shared-ui/components/SelectField";
import TextAreaField from "@/shared-ui/components/TextAreaField";
import TextField from "@/shared-ui/components/TextField";

const STATUS_OPTIONS = [
  { value: "ONGOING", label: "Sedang Berjalan (ONGOING)" },
  { value: "UPCOMING", label: "Akan Datang (UPCOMING)" },
  { value: "COMPLETED", label: "Selesai (COMPLETED)" },
] as const;

const DISTRICT_OPTIONS = [
  { value: "Seluruh 13 Kecamatan", label: "Seluruh 13 Kecamatan" },
  ...KOTA_TANGERANG_DISTRICTS.map((d) => ({ value: d, label: `Kec. ${d}` })),
];

const PUBLISH_OPTIONS = [
  { value: "true", label: "Tayang di Publik" },
  { value: "false", label: "Simpan sebagai Draft" },
] as const;

interface PriorityProgramFormViewProps {
  readonly editingProgram: PriorityProgramRecord | null;
  readonly coverUrl: string;
  readonly coverAlt: string;
  readonly uploadFeedback: {
    readonly ok: boolean;
    readonly text: string;
  } | null;
  readonly errorMessage: string | null;
  readonly isSubmitting: boolean;
  readonly onChangeCoverUrl: (url: string) => void;
  readonly onChangeCoverAlt: (alt: string) => void;
  readonly onClearUploadFeedback: () => void;
  readonly onUploadFile: (
    file: File,
    onProgress: (percent: number) => void,
  ) => Promise<void>;
  readonly onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  readonly onCancel: () => void;
}

export function PriorityProgramFormView({
  editingProgram,
  coverUrl,
  coverAlt,
  uploadFeedback,
  errorMessage,
  isSubmitting,
  onChangeCoverUrl,
  onChangeCoverAlt,
  onClearUploadFeedback,
  onUploadFile,
  onSubmit,
  onCancel,
}: PriorityProgramFormViewProps) {
  return (
    <form onSubmit={onSubmit} className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {editingProgram ? (
        <input type="hidden" name="id" value={editingProgram.id} />
      ) : null}
      <TextField
        id="prog-title"
        name="title"
        label="Judul Program"
        placeholder="Contoh: Digitalisasi & Pembinaan Takmir Masjid"
        defaultValue={editingProgram?.title ?? ""}
        required
      />
      <SelectField
        id="prog-status"
        name="status"
        label="Status Program"
        defaultValue={editingProgram?.status ?? "ONGOING"}
        options={STATUS_OPTIONS}
      />
      <TextField
        id="prog-progress"
        name="progressPercent"
        type="number"
        min={0}
        max={100}
        label="Capaian Progres (0 - 100%)"
        placeholder="Contoh: 0"
        defaultValue={
          editingProgram ? String(editingProgram.progressPercent) : ""
        }
        required
      />
      <SelectField
        id="prog-district"
        name="targetDistrict"
        label="Target Wilayah / Kecamatan"
        defaultValue={editingProgram?.targetDistrict ?? "Seluruh 13 Kecamatan"}
        options={DISTRICT_OPTIONS}
      />
      <SelectField
        id="prog-published"
        name="isPublished"
        label="Visibilitas Publik"
        defaultValue={editingProgram?.isPublished === false ? "false" : "true"}
        options={PUBLISH_OPTIONS}
      />
      <TextField
        id="prog-sort"
        name="sortOrder"
        type="number"
        min={0}
        label="Urutan Tampil"
        placeholder="Contoh: 1 (kosongkan untuk urutan awal)"
        defaultValue={editingProgram ? String(editingProgram.sortOrder) : ""}
      />

      <PosterUploadField
        idPrefix="prog"
        label="Poster Program"
        altPlaceholder="Deskripsi gambar (opsional)"
        coverUrl={coverUrl}
        coverAlt={coverAlt}
        uploadFeedback={uploadFeedback}
        onChangeUrl={onChangeCoverUrl}
        onChangeAlt={onChangeCoverAlt}
        onClearFeedback={onClearUploadFeedback}
        onUploadFile={onUploadFile}
      />

      <div className="flex flex-col justify-stretch">
        <TextAreaField
          id="prog-summary"
          name="summary"
          label="Ringkasan Program"
          placeholder="Jelaskan secara singkat tujuan dan manfaat program ini..."
          rows={4}
          defaultValue={editingProgram?.summary ?? ""}
          required
        />
      </div>

      {errorMessage ? (
        <output className="md:col-span-2 block rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
          {errorMessage}
        </output>
      ) : null}

      <div className="md:col-span-2 flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Batal
        </Button>
        <Button type="submit" leftIcon={Plus} isLoading={isSubmitting}>
          {editingProgram
            ? "Perbarui Program Prioritas"
            : "Simpan Program Prioritas"}
        </Button>
      </div>
    </form>
  );
}
