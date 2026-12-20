"use client";

import { useActionState } from "react";
import {
  type CmsActionState,
  updateSiteSettingAction,
} from "@/modules/cms/presentation/actions/CmsCoreActions";
import type { SiteSettingRecord } from "@/modules/settings/domain/interfaces/SiteSettingInterfaces";
import { SettingsDetailField } from "@/sections/settings/atoms/SettingsDetailField";
import { SettingsFormView } from "@/sections/settings/molecules/SettingsFormView";

const INITIAL_STATE: CmsActionState = { ok: false, message: null };

interface SettingsViewProps {
  readonly setting: SiteSettingRecord | null;
}

export function SettingsView({ setting }: SettingsViewProps) {
  const [state, formAction, isPending] = useActionState(
    updateSiteSettingAction,
    INITIAL_STATE,
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <SettingsDetailField
          label="Nama Situs"
          value={setting?.siteName ?? "LTMNU Kota Tangerang"}
        />
        <SettingsDetailField
          label="WhatsApp Sekretariat"
          value={setting?.whatsappNumber ?? "—"}
        />
        <SettingsDetailField
          label="Analytics (GA4)"
          value={setting?.ga4MeasurementId ?? "Belum diatur"}
        />
      </div>

      <SettingsFormView
        setting={setting}
        isPending={isPending}
        stateMessage={state.message}
        stateOk={state.ok}
        formAction={formAction}
      />
    </div>
  );
}
