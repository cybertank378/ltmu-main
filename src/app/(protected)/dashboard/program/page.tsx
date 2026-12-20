import { getCmsContainer } from "@/core/di/container";
import { ProgramSection } from "@/sections/program/pages/ProgramSection";
import { requireAdminSession } from "@/security/adminSession";

export const instant = false;

export default async function DashboardProgramPage() {
  await requireAdminSession(["SUPER_ADMIN", "ADMIN_LTMNU"]);
  const { listPriorityProgramsUseCase, listActivitySchedulesUseCase } =
    getCmsContainer();

  const [programs, schedules] = await Promise.all([
    listPriorityProgramsUseCase.execute(),
    listActivitySchedulesUseCase.execute(),
  ]);

  return <ProgramSection programs={programs} schedules={schedules} />;
}
