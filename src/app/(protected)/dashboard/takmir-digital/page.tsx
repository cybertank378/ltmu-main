import { getCmsContainer } from "@/core/di/container";
import { TakmirDigitalSection } from "@/sections/settings/pages/TakmirDigitalSection";
import { requireAdminSession } from "@/security/adminSession";

export const instant = false;

export default async function DashboardTakmirDigitalPage() {
  await requireAdminSession(["SUPER_ADMIN", "ADMIN_LTMNU"]);
  const { takmirDigitalSectionRepository } = getCmsContainer();
  const section = await takmirDigitalSectionRepository.getDefault();

  return <TakmirDigitalSection section={section} />;
}
