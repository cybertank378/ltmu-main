import { Mail, MapPin, Phone } from "lucide-react";
import type { Metadata } from "next";
import { getCachedOrgProfile } from "@/libs/publicCachedQueries";
import { ContactPublicForm } from "@/sections/contact/organisms/ContactPublicForm";
import { Breadcrumb } from "@/sections/landing/molecules/Breadcrumb";

export const metadata: Metadata = {
  title: "Kontak & Pendaftaran Takmir | LTMNU Kota Tangerang",
  description:
    "Hubungi Sekretariat PC LTMNU Kota Tangerang atau daftarkan takmir masjid Anda melalui formulir resmi.",
};

export default async function KontakPage() {
  const profile = await getCachedOrgProfile();

  return (
    <main className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
      <div className="space-y-4">
        <Breadcrumb items={[{ label: "Kontak" }]} />
        <div className="max-w-3xl space-y-2">
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-800">
            Sekretariat &amp; Layanan Pengurus
          </p>
          <h1 className="font-serif text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Hubungi PC LTMNU Kota Tangerang
          </h1>
          <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
            Kirimkan pertanyaan, ajukan pendaftaran takmir masjid, atau
            kolaborasi program kemakmuran masjid.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <ContactPublicForm />
        </div>

        <aside className="space-y-6 lg:col-span-4">
          <div className="space-y-4 rounded-2xl border border-emerald-900/15 bg-emerald-950 p-6 text-white">
            <h2 className="font-serif text-lg font-bold text-white">
              Sekretariat Resmi
            </h2>
            <div className="space-y-3 text-xs leading-relaxed text-emerald-100/90">
              <p className="flex items-start gap-2">
                <MapPin
                  size={15}
                  className="mt-0.5 shrink-0 text-amber-300"
                  aria-hidden="true"
                />
                <span>
                  {profile?.secretariatAddress ??
                    "Gedung PCNU Kota Tangerang, Cikokol, Kota Tangerang"}
                </span>
              </p>
              <p className="flex items-center gap-2">
                <Mail size={15} className="shrink-0 text-amber-300" />
                <span>
                  {profile?.email ?? "sekretariat@ltmnukotatangerang.com"}
                </span>
              </p>
              <p className="flex items-center gap-2">
                <Phone size={15} className="shrink-0 text-amber-300" />
                <span>{profile?.phone ?? "(021) 5579-0000"}</span>
              </p>
            </div>
            {profile?.mapsExternalUrl ? (
              <a
                href={profile.mapsExternalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block rounded-lg border border-white/25 bg-white/10 px-3.5 py-2 text-xs font-semibold text-amber-300 hover:bg-white/20"
              >
                Buka Lokasi di Google Maps
              </a>
            ) : null}
          </div>
        </aside>
      </div>
    </main>
  );
}
