"use client";

import { Building2, Save } from "lucide-react";
import { useActionState, useState } from "react";
import {
  type CmsActionState,
  updateOrganizationProfileAction,
} from "@/modules/cms/presentation/actions/CmsCoreActions";
import type { OrganizationProfileRecord } from "@/modules/organization/domain/interfaces/OrganizationProfileInterfaces";
import {
  missionsToTiptapJson,
  plainTextToTiptapJson,
} from "@/modules/organization/domain/value-objects/orgRichText";
import { Button } from "@/shared-ui/components/Button";
import { RichTextEditor } from "@/shared-ui/components/RichTextEditor";
import TextAreaField from "@/shared-ui/components/TextAreaField";
import TextField from "@/shared-ui/components/TextField";

const INITIAL_STATE: CmsActionState = { ok: false, message: null };

interface OrgProfileFormCardProps {
  readonly profile: OrganizationProfileRecord | null;
}

export function OrgProfileFormCard({ profile }: OrgProfileFormCardProps) {
  const [profileState, profileAction, isSavingProfile] = useActionState(
    updateOrganizationProfileAction,
    INITIAL_STATE,
  );

  const [visionJson, setVisionJson] = useState(() =>
    plainTextToTiptapJson(profile?.vision ?? ""),
  );
  const [missionsJson, setMissionsJson] = useState(() =>
    missionsToTiptapJson(profile?.missionJson ?? []),
  );
  const [strategicGoalsJson, setStrategicGoalsJson] = useState(() =>
    missionsToTiptapJson(profile?.strategicGoalsJson ?? []),
  );

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
      <div className="flex items-start gap-3 border-b border-slate-100 pb-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-ltmnu-200 bg-ltmnu-50 text-ltmnu-800">
          <Building2 size={18} aria-hidden="true" />
        </div>
        <div>
          <h2 className="font-serif text-lg font-bold text-slate-950">
            Profil Resmi Lembaga
          </h2>
          <p className="text-xs text-slate-500">
            Informasi identitas, nomor SK, visi, misi (editor rich text Tiptap),
            dan kontak sekretariat yang tampil di halaman Profil publik.
          </p>
        </div>
      </div>

      <form action={profileAction} className="mt-5 space-y-5">
        {/* Identitas & SK */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-ltmnu-900">
            1. Identitas &amp; Nomor SK
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextField
              id="org-name"
              name="name"
              label="Nama Lembaga"
              defaultValue={profile?.name ?? "PC LTMNU Kota Tangerang"}
              required
            />
            <TextField
              id="org-sk"
              name="skNumber"
              label="Nomor SK Kepengurusan"
              placeholder="Contoh: SK PCNU No. 01/2025"
              defaultValue={profile?.skNumber ?? ""}
              required
            />
          </div>
          <TextField
            id="org-tagline"
            name="tagline"
            label="Slogan / Tagline Singkat"
            placeholder="Memakmurkan Masjid, Menyejahterakan Umat"
            defaultValue={profile?.tagline ?? ""}
          />
        </div>

        {/* Visi, Misi & 8 Tujuan Strategis (Tiptap Rich Text Editor) */}
        <div className="space-y-4 border-t border-slate-100 pt-5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-ltmnu-900">
            2. Visi, Misi &amp; 8 Tujuan Strategis (Tiptap Editor)
          </h3>

          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-slate-700">Visi Lembaga</p>
            <input type="hidden" name="vision" value={visionJson} />
            <RichTextEditor
              draftKey="ltmnu-org-vision-draft"
              initialJson={visionJson}
              placeholder="Tuliskan visi resmi lembaga..."
              minHeightClass="min-h-28"
              onChangeJson={setVisionJson}
            />
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-slate-700">Misi Lembaga</p>
            <input type="hidden" name="missionsText" value={missionsJson} />
            <RichTextEditor
              draftKey="ltmnu-org-missions-draft"
              initialJson={missionsJson}
              placeholder="Tuliskan misi resmi lembaga..."
              minHeightClass="min-h-40"
              onChangeJson={setMissionsJson}
            />
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-slate-700">
              8 Tujuan Strategis
            </p>
            <input
              type="hidden"
              name="strategicGoalsText"
              value={strategicGoalsJson}
            />
            <RichTextEditor
              draftKey="ltmnu-org-strategic-goals-draft"
              initialJson={strategicGoalsJson}
              placeholder="Tuliskan 8 tujuan strategis lembaga..."
              minHeightClass="min-h-40"
              onChangeJson={setStrategicGoalsJson}
            />
          </div>
        </div>

        {/* Sekretariat & Kontak */}
        <div className="space-y-4 border-t border-slate-100 pt-5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-ltmnu-900">
            3. Alamat Sekretariat &amp; Kontak
          </h3>
          <TextAreaField
            id="org-address"
            name="secretariatAddress"
            label="Alamat Lengkap Sekretariat"
            rows={2}
            defaultValue={profile?.secretariatAddress ?? ""}
            required
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextField
              id="org-email"
              name="email"
              type="email"
              label="Email Resmi"
              defaultValue={profile?.email ?? ""}
              required
            />
            <TextField
              id="org-phone"
              name="phone"
              label="Nomor Telepon"
              defaultValue={profile?.phone ?? ""}
              required
            />
            <TextField
              id="org-wa"
              name="whatsappNumber"
              label="Nomor WhatsApp (628...)"
              defaultValue={profile?.whatsappNumber ?? ""}
              required
            />
            <TextField
              id="org-maps"
              name="mapsExternalUrl"
              label="Link Lokasi Google Maps"
              placeholder="https://maps.google.com/..."
              defaultValue={profile?.mapsExternalUrl ?? ""}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
          <div>
            {profileState.message ? (
              <output
                className={`inline-block rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  profileState.ok
                    ? "border border-emerald-200 bg-emerald-50 text-emerald-900"
                    : "border border-red-200 bg-red-50 text-red-700"
                }`}
              >
                {profileState.message}
              </output>
            ) : null}
          </div>
          <Button type="submit" leftIcon={Save} isLoading={isSavingProfile}>
            Simpan Profil Lembaga
          </Button>
        </div>
      </form>
    </section>
  );
}
