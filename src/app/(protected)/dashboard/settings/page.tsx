import { getCmsContainer } from "@/core/di/container";
import { SettingsSection } from "@/sections/settings/pages/SettingsSection";
import { requireAdminSession } from "@/security/adminSession";

export const instant = false;

export default async function DashboardSettingsPage() {
  await requireAdminSession(["SUPER_ADMIN"]);
  const { siteSettingRepository } = getCmsContainer();
  const setting = await siteSettingRepository.getDefault();

  return <SettingsSection setting={setting} />;
}
