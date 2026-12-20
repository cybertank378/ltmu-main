"use client";

import { CalendarDays, Layers, LayoutGrid, List, Plus } from "lucide-react";
import { type FormEvent, useState } from "react";
import type { ActivityScheduleRecord } from "@/modules/program/domain/interfaces/ActivityScheduleInterfaces";
import type { PriorityProgramRecord } from "@/modules/program/domain/interfaces/PriorityProgramInterfaces";
import { useProgramApi } from "@/modules/program/presentation/hooks/useProgramApi";
import { ActivityScheduleFormView } from "@/sections/program/molecules/ActivityScheduleFormView";
import { ActivityScheduleTableView } from "@/sections/program/molecules/ActivityScheduleTableView";
import { PriorityProgramFormView } from "@/sections/program/molecules/PriorityProgramFormView";
import { PriorityProgramTableView } from "@/sections/program/molecules/PriorityProgramTableView";
import { Button } from "@/shared-ui/components/Button";
import { Modal } from "@/shared-ui/components/Modal";

interface UploadFeedback {
  readonly ok: boolean;
  readonly text: string;
}

interface ProgramViewProps {
  readonly programs: readonly PriorityProgramRecord[];
  readonly schedules: readonly ActivityScheduleRecord[];
}

export function ProgramView({ programs, schedules }: ProgramViewProps) {
  const {
    isLoading,
    saveProgram,
    removeProgram,
    saveSchedule,
    removeSchedule,
    uploadPoster,
  } = useProgramApi();

  const [activeTab, setActiveTab] = useState<"programs" | "schedules">(
    "programs",
  );
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
  const [banner, setBanner] = useState<string | null>(null);

  const [programModalOpen, setProgramModalOpen] = useState(false);
  const [editingProgram, setEditingProgram] =
    useState<PriorityProgramRecord | null>(null);
  const [progCoverUrl, setProgCoverUrl] = useState("");
  const [progCoverAlt, setProgCoverAlt] = useState("");
  const [progUploadFeedback, setProgUploadFeedback] =
    useState<UploadFeedback | null>(null);
  const [progError, setProgError] = useState<string | null>(null);

  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [editingSchedule, setEditingSchedule] =
    useState<ActivityScheduleRecord | null>(null);
  const [schedCoverUrl, setSchedCoverUrl] = useState("");
  const [schedCoverAlt, setSchedCoverAlt] = useState("");
  const [schedUploadFeedback, setSchedUploadFeedback] =
    useState<UploadFeedback | null>(null);
  const [schedError, setSchedError] = useState<string | null>(null);

  function openCreateProgram() {
    setBanner(null);
    setProgError(null);
    setEditingProgram(null);
    setProgCoverUrl("");
    setProgCoverAlt("");
    setProgUploadFeedback(null);
    setProgramModalOpen(true);
  }

  function openEditProgram(program: PriorityProgramRecord) {
    setBanner(null);
    setProgError(null);
    setEditingProgram(program);
    setProgCoverUrl(program.coverImageUrl ?? "");
    setProgCoverAlt(program.coverImageAlt ?? "");
    setProgUploadFeedback(null);
    setProgramModalOpen(true);
  }

  function openCreateSchedule() {
    setBanner(null);
    setSchedError(null);
    setEditingSchedule(null);
    setSchedCoverUrl("");
    setSchedCoverAlt("");
    setSchedUploadFeedback(null);
    setScheduleModalOpen(true);
  }

  function openEditSchedule(schedule: ActivityScheduleRecord) {
    setBanner(null);
    setSchedError(null);
    setEditingSchedule(schedule);
    setSchedCoverUrl(schedule.coverImageUrl ?? "");
    setSchedCoverAlt(schedule.coverImageAlt ?? "");
    setSchedUploadFeedback(null);
    setScheduleModalOpen(true);
  }

  async function handleProgramSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProgError(null);
    const formData = new FormData(event.currentTarget);
    const result = await saveProgram(formData);
    if (!result.ok) {
      setProgError(result.message ?? "Gagal menyimpan Program Prioritas.");
      return;
    }
    setProgramModalOpen(false);
    setEditingProgram(null);
    setBanner(result.message ?? "Program Prioritas berhasil disimpan.");
  }

  async function handleScheduleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSchedError(null);
    const formData = new FormData(event.currentTarget);
    const result = await saveSchedule(formData);
    if (!result.ok) {
      setSchedError(result.message ?? "Gagal menyimpan Agenda Kegiatan.");
      return;
    }
    setScheduleModalOpen(false);
    setEditingSchedule(null);
    setBanner(result.message ?? "Agenda Kegiatan berhasil disimpan.");
  }

  async function handleUploadPoster(
    target: "program" | "schedule",
    file: File,
    onProgress: (percent: number) => void,
  ) {
    const folder = target === "program" ? "programs" : "schedules";
    const setFeedback =
      target === "program" ? setProgUploadFeedback : setSchedUploadFeedback;
    const setUrl = target === "program" ? setProgCoverUrl : setSchedCoverUrl;

    setFeedback(null);
    const result = await uploadPoster(file, folder, onProgress);
    if (!result.ok || !result.url) {
      setFeedback({
        ok: false,
        text: result.errorMessage ?? "Gagal mengunggah gambar.",
      });
      return;
    }
    setUrl(result.url);
    setFeedback({ ok: true, text: "Gambar berhasil diunggah." });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant={activeTab === "programs" ? "primary" : "outline"}
            leftIcon={Layers}
            onClick={() => {
              setActiveTab("programs");
              setBanner(null);
            }}
          >
            Program Prioritas ({programs.length})
          </Button>
          <Button
            type="button"
            variant={activeTab === "schedules" ? "primary" : "outline"}
            leftIcon={CalendarDays}
            onClick={() => {
              setActiveTab("schedules");
              setBanner(null);
            }}
          >
            Agenda Kegiatan ({schedules.length})
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-lg border border-slate-200 bg-white p-0.5">
            <Button
              type="button"
              size="sm"
              variant={viewMode === "grid" ? "primary" : "ghost"}
              aria-label="Tampilan Grid"
              leftIcon={LayoutGrid}
              onClick={() => setViewMode("grid")}
            >
              Grid
            </Button>
            <Button
              type="button"
              size="sm"
              variant={viewMode === "table" ? "primary" : "ghost"}
              aria-label="Tampilan Tabel"
              leftIcon={List}
              onClick={() => setViewMode("table")}
            >
              Tabel
            </Button>
          </div>
          <Button
            type="button"
            leftIcon={Plus}
            onClick={
              activeTab === "programs" ? openCreateProgram : openCreateSchedule
            }
          >
            {activeTab === "programs" ? "Tambah Program" : "Tambah Agenda"}
          </Button>
        </div>
      </div>

      {banner ? (
        <output className="block rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-900">
          {banner}
        </output>
      ) : null}

      {activeTab === "programs" ? (
        <PriorityProgramTableView
          programs={programs}
          viewMode={viewMode}
          isLoading={isLoading}
          onEdit={openEditProgram}
          onDelete={(id) => void removeProgram(id)}
        />
      ) : (
        <ActivityScheduleTableView
          schedules={schedules}
          viewMode={viewMode}
          isLoading={isLoading}
          onEdit={openEditSchedule}
          onDelete={(id) => void removeSchedule(id)}
        />
      )}

      <Modal
        open={programModalOpen}
        onClose={() => setProgramModalOpen(false)}
        title={
          editingProgram ? "Edit Program Prioritas" : "Tambah Program Prioritas"
        }
        subtitle="Lengkapi informasi program dan poster untuk ditampilkan di Serambi & halaman Program."
        size="lg"
      >
        <PriorityProgramFormView
          key={`prog-form-${editingProgram?.id ?? "new"}-${String(programModalOpen)}`}
          editingProgram={editingProgram}
          coverUrl={progCoverUrl}
          coverAlt={progCoverAlt}
          uploadFeedback={progUploadFeedback}
          errorMessage={progError}
          isSubmitting={isLoading}
          onChangeCoverUrl={setProgCoverUrl}
          onChangeCoverAlt={setProgCoverAlt}
          onClearUploadFeedback={() => setProgUploadFeedback(null)}
          onUploadFile={(file, onProgress) =>
            handleUploadPoster("program", file, onProgress)
          }
          onSubmit={(event) => void handleProgramSubmit(event)}
          onCancel={() => setProgramModalOpen(false)}
        />
      </Modal>

      <Modal
        open={scheduleModalOpen}
        onClose={() => setScheduleModalOpen(false)}
        title={
          editingSchedule ? "Edit Agenda Kegiatan" : "Tambah Agenda Kegiatan"
        }
        subtitle="Atur jadwal kegiatan harian atau bulanan beserta poster acara."
        size="lg"
      >
        <ActivityScheduleFormView
          key={`sched-form-${editingSchedule?.id ?? "new"}-${String(scheduleModalOpen)}`}
          editingSchedule={editingSchedule}
          coverUrl={schedCoverUrl}
          coverAlt={schedCoverAlt}
          uploadFeedback={schedUploadFeedback}
          errorMessage={schedError}
          isSubmitting={isLoading}
          onChangeCoverUrl={setSchedCoverUrl}
          onChangeCoverAlt={setSchedCoverAlt}
          onClearUploadFeedback={() => setSchedUploadFeedback(null)}
          onUploadFile={(file, onProgress) =>
            handleUploadPoster("schedule", file, onProgress)
          }
          onSubmit={(event) => void handleScheduleSubmit(event)}
          onCancel={() => setScheduleModalOpen(false)}
        />
      </Modal>
    </div>
  );
}
