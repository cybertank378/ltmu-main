import type { SiteSettingRecord } from "@/modules/settings/domain/interfaces/SiteSettingInterfaces";
import { SettingsView } from "@/sections/settings/organisms/SettingsView";

interface SettingsSectionProps {
  readonly setting: SiteSettingRecord | null;
}

export function SettingsSection({ setting }: SettingsSectionProps) {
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
      <SettingsView setting={setting} />
    </div>
  );
}
