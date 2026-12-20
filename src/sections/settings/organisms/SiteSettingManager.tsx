"use client";

import { Save } from "lucide-react";
import { useActionState } from "react";
import {
  type CmsActionState,
  updateSiteSettingAction,
} from "@/modules/cms/presentation/actions/CmsCoreActions";
import type { SiteSettingRecord } from "@/modules/settings/domain/interfaces/SiteSettingInterfaces";
import { Button } from "@/shared-ui/components/Button";
import TextAreaField from "@/shared-ui/components/TextAreaField";
import TextField from "@/shared-ui/components/TextField";

const INITIAL_STATE: CmsActionState = { ok: false, message: null };

interface SiteSettingManagerProps {
  readonly setting: SiteSettingRecord | null;
}

export function SiteSettingManager({ setting }: SiteSettingManagerProps) {
  const [state, formAction, isPending] = useActionState(
    updateSiteSettingAction,
    INITIAL_STATE,
  );

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6">
      <h2 className="text-base font-bold text-slate-950">
        Pengaturan Global Website &amp; Integrasi Analitik
      </h2>
      <form
        action={formAction}
        className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2"
      >
        <TextField
          id="set-name"
          name="siteName"
          label="Nama Website"
          defaultValue={setting?.siteName ?? "LTMNU Kota Tangerang"}
          required
        />
        <TextField
          id="set-email"
          name="email"
          type="email"
          label="Email Kontak"
          defaultValue={setting?.email ?? ""}
          required
        />
        <TextField
          id="set-wa"
          name="whatsappNumber"
          label="Nomor Floating WhatsApp"
          defaultValue={setting?.whatsappNumber ?? ""}
          required
        />
        <TextField
          id="set-wa-msg"
          name="whatsappGreeting"
          label="Pesan Default WhatsApp"
          defaultValue={setting?.whatsappGreeting ?? ""}
        />
        <TextField
          id="set-logo"
          name="logoUrl"
          label="URL Logo WebP"
          defaultValue={setting?.logoUrl ?? ""}
        />
        <TextField
          id="set-favicon"
          name="faviconUrl"
          label="URL Favicon"
          defaultValue={setting?.faviconUrl ?? ""}
        />
        <div className="md:col-span-2">
          <TextAreaField
            id="set-address"
            name="address"
            label="Alamat Sekretariat Footer"
            rows={2}
            defaultValue={setting?.address ?? ""}
            required
          />
        </div>
        <TextField
          id="set-ig"
          name="instagramUrl"
          label="URL Instagram"
          defaultValue={setting?.socialLinksJson.instagram ?? ""}
        />
        <TextField
          id="set-yt"
          name="youtubeUrl"
          label="URL YouTube"
          defaultValue={setting?.socialLinksJson.youtube ?? ""}
        />
        <TextField
          id="set-fb"
          name="facebookUrl"
          label="URL Facebook"
          defaultValue={setting?.socialLinksJson.facebook ?? ""}
        />
        <TextField
          id="set-ga4"
          name="ga4MeasurementId"
          label="GA4 Measurement ID (G-XXXX)"
          defaultValue={setting?.ga4MeasurementId ?? ""}
        />
        <TextField
          id="set-gtm"
          name="gtmContainerId"
          label="GTM Container ID (GTM-XXXX)"
          defaultValue={setting?.gtmContainerId ?? ""}
        />
        <TextField
          id="set-seo-title"
          name="seoDefaultTitle"
          label="Default SEO Title"
          defaultValue={setting?.seoDefaultTitle ?? ""}
        />
        <div className="md:col-span-2">
          <TextAreaField
            id="set-seo-desc"
            name="seoDefaultDesc"
            label="Default SEO Meta Description"
            rows={2}
            defaultValue={setting?.seoDefaultDesc ?? ""}
          />
        </div>

        {state.message ? (
          <output
            className={`md:col-span-2 block rounded-lg px-3 py-2 text-xs font-medium ${
              state.ok
                ? "bg-emerald-50 text-emerald-900"
                : "bg-red-50 text-red-700"
            }`}
          >
            {state.message}
          </output>
        ) : null}

        <div className="md:col-span-2 flex justify-end">
          <Button type="submit" leftIcon={Save} isLoading={isPending}>
            Simpan Pengaturan Global
          </Button>
        </div>
      </form>
    </section>
  );
}
