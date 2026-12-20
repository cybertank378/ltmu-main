"use client";

import { Plus } from "lucide-react";
import type { FormEvent } from "react";
import { KOTA_TANGERANG_DISTRICTS } from "@/core/constants/tangerang-districts";
import type { ActivityScheduleRecord } from "@/modules/program/domain/interfaces/ActivityScheduleInterfaces";
import { PosterUploadField } from "@/sections/program/molecules/PosterUploadField";
import { Button } from "@/shared-ui/components/Button";
import SelectField from "@/shared-ui/components/SelectField";
import TextAreaField from "@/shared-ui/components/TextAreaField";
import TextField from "@/shared-ui/components/TextField";

const FREQUENCY_OPTIONS = [
  { value: "DAILY", label: "Agenda Harian (DAILY)" },
  { value: "MONTHLY", label: "Agenda Bulanan (MONTHLY)" },
] as const;

const SCHEDULE_DISTRICT_OPTIONS = KOTA_TANGERANG_DISTRICTS.map((d) => ({
  value: d,
  label: `Kec. ${d}`,
}));

interface ActivityScheduleFormViewProps {
  readonly editingSchedule: ActivityScheduleRecord | null;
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

export function ActivityScheduleFormView({
  editingSchedule,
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
}: ActivityScheduleFormViewProps) {
  return (
    <form onSubmit={onSubmit} className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {editingSchedule ? (
        <input type="hidden" name="id" value={editingSchedule.id} />
      ) : null}
      <TextField
        id="sched-title"
        name="title"
        label="Nama Kegiatan"
        placeholder="Contoh: Kajian Rutin & Pembinaan Takmir"
        defaultValue={editingSchedule?.title ?? ""}
        required
      />
      <SelectField
        id="sched-freq"
        name="frequency"
        label="Frekuensi Agenda"
        defaultValue={editingSchedule?.frequency ?? "DAILY"}
        options={FREQUENCY_OPTIONS}
      />
      <SelectField
        id="sched-district"
        name="districtName"
        label="Kecamatan (Kota Tangerang)"
        defaultValue={editingSchedule?.districtName ?? "Tangerang"}
        options={SCHEDULE_DISTRICT_OPTIONS}
      />
      <TextField
        id="sched-location"
        name="location"
        label="Nama Masjid / Lokasi"
        placeholder="Contoh: Masjid Raya Al-A'zhom Kota Tangerang"
        defaultValue={editingSchedule?.location ?? ""}
        required
      />
      <TextField
        id="sched-date"
        name="startDate"
        type="date"
        label="Tanggal Kegiatan"
        defaultValue={
          editingSchedule
            ? new Date(editingSchedule.startDate).toISOString().slice(0, 10)
            : ""
        }
        required
      />
      <TextField
        id="sched-time"
        name="timeLabel"
        label="Waktu & Penceramah/Pengisi"
        placeholder="Contoh: Ba'da Maghrib — KH. Ahmad Fauzi"
        defaultValue={editingSchedule?.timeLabel ?? ""}
        required
      />

      <PosterUploadField
        idPrefix="sched"
        label="Poster Kegiatan"
        altPlaceholder="Deskripsi poster (opsional)"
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
          id="sched-desc"
          name="description"
          label="Keterangan Tambahan (Opsional)"
          placeholder="Catatan tambahan mengenai kegiatan..."
          rows={4}
          defaultValue={editingSchedule?.description ?? ""}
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
          {editingSchedule
            ? "Perbarui Agenda Kegiatan"
            : "Simpan Agenda Kegiatan"}
        </Button>
      </div>
    </form>
  );
}
