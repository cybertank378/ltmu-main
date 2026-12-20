import type { ActivityScheduleRecord } from "@/modules/program/domain/interfaces/ActivityScheduleInterfaces";
import type { PriorityProgramRecord } from "@/modules/program/domain/interfaces/PriorityProgramInterfaces";
import { ProgramView } from "@/sections/program/organisms/ProgramView";

interface ProgramSectionProps {
  readonly programs: readonly PriorityProgramRecord[];
  readonly schedules: readonly ActivityScheduleRecord[];
}

export function ProgramSection({ programs, schedules }: ProgramSectionProps) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold tracking-tight text-slate-950">
          Kelola Program Prioritas &amp; Agenda Kegiatan
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Atur capaian program strategis serta jadwal kegiatan harian dan
          bulanan di 13 kecamatan Kota Tangerang.
        </p>
      </div>
      <ProgramView programs={programs} schedules={schedules} />
    </div>
  );
}
