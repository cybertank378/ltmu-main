import { getCmsContainer } from "@/core/di/container";
import { ProgramManager } from "@/sections/program/organisms/ProgramManager";
import { requireAdminSession } from "@/security/adminSession";

export default async function DashboardProgramPage() {
  await requireAdminSession(["SUPER_ADMIN", "ADMIN_LTMNU"]);
  const { listPriorityProgramsUseCase, listActivitySchedulesUseCase } =
    getCmsContainer();

  const [programs, schedules] = await Promise.all([
    listPriorityProgramsUseCase.execute(),
    listActivitySchedulesUseCase.execute(),
  ]);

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
      <ProgramManager programs={programs} schedules={schedules} />
    </div>
  );
}
