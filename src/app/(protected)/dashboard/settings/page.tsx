import { getCmsContainer } from "@/core/di/container";
import { SiteSettingManager } from "@/sections/settings/organisms/SiteSettingManager";
import { requireAdminSession } from "@/security/adminSession";

export default async function DashboardSettingsPage() {
  await requireAdminSession(["SUPER_ADMIN"]);
  const { siteSettingRepository } = getCmsContainer();
  const setting = await siteSettingRepository.getDefault();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold tracking-tight text-slate-950">
          Pengaturan Global Website
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Atur identitas situs, tombol Floating WhatsApp, media sosial, serta
          integrasi GA4 dan GTM.
        </p>
      </div>
      <SiteSettingManager setting={setting} />
    </div>
  );
}
