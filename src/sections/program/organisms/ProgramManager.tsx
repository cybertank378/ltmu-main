"use client";

import { CalendarDays, Layers, Plus, Trash2 } from "lucide-react";
import { useActionState, useState } from "react";
import { KOTA_TANGERANG_DISTRICTS } from "@/core/constants/tangerang-districts";
import type { ActivityScheduleRecord } from "@/modules/program/domain/interfaces/ActivityScheduleInterfaces";
import type { PriorityProgramRecord } from "@/modules/program/domain/interfaces/PriorityProgramInterfaces";
import {
  deleteActivityScheduleAction,
  deletePriorityProgramAction,
  type ProgramActionState,
  upsertActivityScheduleAction,
  upsertPriorityProgramAction,
} from "@/modules/program/presentation/actions/ProgramActions";
import { Button } from "@/shared-ui/components/Button";
import SelectField from "@/shared-ui/components/SelectField";
import TextAreaField from "@/shared-ui/components/TextAreaField";
import TextField from "@/shared-ui/components/TextField";

const INITIAL_STATE: ProgramActionState = { ok: false, message: null };

const STATUS_OPTIONS = [
  { value: "ONGOING", label: "Sedang Berjalan (ONGOING)" },
  { value: "UPCOMING", label: "Akan Datang (UPCOMING)" },
  { value: "COMPLETED", label: "Selesai (COMPLETED)" },
] as const;

const FREQUENCY_OPTIONS = [
  { value: "DAILY", label: "Agenda Harian (DAILY)" },
  { value: "MONTHLY", label: "Agenda Bulanan (MONTHLY)" },
] as const;

const DISTRICT_OPTIONS = [
  { value: "Seluruh 13 Kecamatan", label: "Seluruh 13 Kecamatan" },
  ...KOTA_TANGERANG_DISTRICTS.map((d) => ({ value: d, label: `Kec. ${d}` })),
];

const SCHEDULE_DISTRICT_OPTIONS = KOTA_TANGERANG_DISTRICTS.map((d) => ({
  value: d,
  label: `Kec. ${d}`,
}));

const PUBLISH_OPTIONS = [
  { value: "true", label: "Tayang di Publik" },
  { value: "false", label: "Simpan sebagai Draft" },
] as const;

interface ProgramManagerProps {
  readonly programs: readonly PriorityProgramRecord[];
  readonly schedules: readonly ActivityScheduleRecord[];
}

export function ProgramManager({ programs, schedules }: ProgramManagerProps) {
  const [activeTab, setActiveTab] = useState<"programs" | "schedules">(
    "programs",
  );
  const [programState, programAction, isSavingProgram] = useActionState(
    upsertPriorityProgramAction,
    INITIAL_STATE,
  );
  const [scheduleState, scheduleAction, isSavingSchedule] = useActionState(
    upsertActivityScheduleAction,
    INITIAL_STATE,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant={activeTab === "programs" ? "primary" : "outline"}
          leftIcon={Layers}
          onClick={() => setActiveTab("programs")}
        >
          Program Prioritas ({programs.length})
        </Button>
        <Button
          type="button"
          variant={activeTab === "schedules" ? "primary" : "outline"}
          leftIcon={CalendarDays}
          onClick={() => setActiveTab("schedules")}
        >
          Agenda Kegiatan ({schedules.length})
        </Button>
      </div>

      {activeTab === "programs" ? (
        <div className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-base font-bold text-slate-950">
              Tambah Program Prioritas
            </h2>
            <form
              action={programAction}
              className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2"
            >
              <TextField
                id="prog-title"
                name="title"
                label="Judul Program"
                placeholder="Sertifikasi & Digitalisasi 100 Masjid Kota Tangerang"
                required
              />
              <SelectField
                id="prog-status"
                name="status"
                label="Status Program"
                defaultValue="ONGOING"
                options={STATUS_OPTIONS}
              />
              <TextField
                id="prog-progress"
                name="progressPercent"
                type="number"
                min={0}
                max={100}
                label="Capaian Progres (0 - 100%)"
                defaultValue="45"
                required
              />
              <SelectField
                id="prog-district"
                name="targetDistrict"
                label="Target Wilayah / Kecamatan"
                defaultValue="Seluruh 13 Kecamatan"
                options={DISTRICT_OPTIONS}
              />
              <SelectField
                id="prog-published"
                name="isPublished"
                label="Visibilitas Publik"
                defaultValue="true"
                options={PUBLISH_OPTIONS}
              />
              <TextField
                id="prog-sort"
                name="sortOrder"
                type="number"
                label="Urutan Tampil"
                defaultValue="0"
              />
              <div className="md:col-span-2">
                <TextAreaField
                  id="prog-summary"
                  name="summary"
                  label="Ringkasan Program"
                  rows={3}
                  required
                />
              </div>
              {programState.message ? (
                <output
                  className={`md:col-span-2 block rounded-lg px-3 py-2 text-xs font-medium ${
                    programState.ok
                      ? "bg-emerald-50 text-emerald-900"
                      : "bg-red-50 text-red-700"
                  }`}
                >
                  {programState.message}
                </output>
              ) : null}
              <div className="md:col-span-2 flex justify-end">
                <Button
                  type="submit"
                  leftIcon={Plus}
                  isLoading={isSavingProgram}
                >
                  Simpan Program Prioritas
                </Button>
              </div>
            </form>
          </section>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {programs.map((program) => (
              <article
                key={program.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-800">
                      {program.status}
                    </span>
                    <span className="font-mono text-xs font-bold text-slate-700">
                      {program.progressPercent}%
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-950">
                    {program.title}
                  </h3>
                  <p className="text-xs text-slate-600">{program.summary}</p>
                  <p className="text-xs font-medium text-slate-500">
                    Target: {program.targetDistrict}
                  </p>
                </div>
                <form
                  action={deletePriorityProgramAction}
                  className="mt-4 flex justify-end border-t border-slate-100 pt-3"
                >
                  <TextField
                    name="id"
                    type="hidden"
                    defaultValue={program.id}
                  />
                  <Button
                    type="submit"
                    size="sm"
                    variant="outline"
                    leftIcon={Trash2}
                  >
                    Hapus
                  </Button>
                </form>
              </article>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-base font-bold text-slate-950">
              Tambah Agenda Kegiatan
            </h2>
            <form
              action={scheduleAction}
              className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2"
            >
              <TextField
                id="sched-title"
                name="title"
                label="Nama Kegiatan"
                placeholder="Kajian Kitab Kuning & Pembinaan Takmir"
                required
              />
              <SelectField
                id="sched-freq"
                name="frequency"
                label="Frekuensi Agenda"
                defaultValue="DAILY"
                options={FREQUENCY_OPTIONS}
              />
              <SelectField
                id="sched-district"
                name="districtName"
                label="Kecamatan (Kota Tangerang)"
                defaultValue="Tangerang"
                options={SCHEDULE_DISTRICT_OPTIONS}
              />
              <TextField
                id="sched-location"
                name="location"
                label="Nama Masjid / Lokasi"
                placeholder="Masjid Raya Al-A'zhom Kota Tangerang"
                required
              />
              <TextField
                id="sched-date"
                name="startDate"
                type="date"
                label="Tanggal Kegiatan"
                required
              />
              <TextField
                id="sched-time"
                name="timeLabel"
                label="Waktu & Penceramah/Pengisi"
                placeholder="Ba'da Maghrib — KH. Ahmad Fauzi"
                required
              />
              <div className="md:col-span-2">
                <TextAreaField
                  id="sched-desc"
                  name="description"
                  label="Keterangan Tambahan (Opsional)"
                  rows={2}
                />
              </div>
              {scheduleState.message ? (
                <output
                  className={`md:col-span-2 block rounded-lg px-3 py-2 text-xs font-medium ${
                    scheduleState.ok
                      ? "bg-emerald-50 text-emerald-900"
                      : "bg-red-50 text-red-700"
                  }`}
                >
                  {scheduleState.message}
                </output>
              ) : null}
              <div className="md:col-span-2 flex justify-end">
                <Button
                  type="submit"
                  leftIcon={Plus}
                  isLoading={isSavingSchedule}
                >
                  Simpan Agenda Kegiatan
                </Button>
              </div>
            </form>
          </section>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {schedules.map((item) => (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="rounded bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-800">
                      {item.frequency === "DAILY" ? "Harian" : "Bulanan"}
                    </span>
                    <span className="text-xs font-medium text-slate-500">
                      Kec. {item.districtName}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-950">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-600">{item.location}</p>
                  <p className="text-xs font-medium text-emerald-800">
                    {item.timeLabel}
                  </p>
                </div>
                <form
                  action={deleteActivityScheduleAction}
                  className="mt-4 flex justify-end border-t border-slate-100 pt-3"
                >
                  <TextField name="id" type="hidden" defaultValue={item.id} />
                  <Button
                    type="submit"
                    size="sm"
                    variant="outline"
                    leftIcon={Trash2}
                  >
                    Hapus
                  </Button>
                </form>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
