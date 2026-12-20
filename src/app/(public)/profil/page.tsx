import { CheckCircle2, FileBadge, MapPin } from "lucide-react";
import type { Metadata } from "next";
import {
  getCachedBoardMembers,
  getCachedOrgProfile,
} from "@/libs/publicCachedQueries";
import { Breadcrumb } from "@/sections/landing/molecules/Breadcrumb";
import { OrgStructureMermaidCard } from "@/sections/organization/molecules/OrgStructureMermaidCard";
import { BoardMemberFilter } from "@/sections/organization/organisms/BoardMemberFilter";

export const metadata: Metadata = {
  title: "Profil Lembaga & Kepengurusan | LTMNU Kota Tangerang",
  description:
    "Visi, Misi, Nomor SK Kepengurusan, Alamat Sekretariat, dan Struktur Pengurus PC LTMNU Kota Tangerang.",
};

export default async function ProfilLembagaPage() {
  const [profile, members] = await Promise.all([
    getCachedOrgProfile(),
    getCachedBoardMembers(),
  ]);

  const orgName = profile?.name ?? "PC LTMNU Kota Tangerang";
  const vision =
    profile?.vision ??
    "Terwujudnya masjid-masjid di Kota Tangerang yang makmur, transparan, dan berdaya berbasis Ahlussunnah wal Jama'ah An-Nahdliyah.";
  const missions =
    profile && profile.missionJson.length > 0
      ? profile.missionJson
      : [
          "Menguatkan tata kelola Idarah, Imarah, dan Riayah masjid di 13 kecamatan Kota Tangerang.",
          "Mendorong transparansi pengelolaan kas masjid dan program kemakmuran umat.",
        ];

  return (
    <main className="mx-auto max-w-7xl space-y-12 px-4 py-10 sm:px-6 lg:px-8">
      <div className="space-y-4">
        <Breadcrumb items={[{ label: "Profil Lembaga" }]} />
        <div className="max-w-3xl space-y-2">
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-800">
            Profil Kelembagaan
          </p>
          <h1 className="font-serif text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            {orgName}
          </h1>
          {profile?.tagline ? (
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              {profile.tagline}
            </p>
          ) : null}
        </div>
      </div>

      {/* Visi, Misi, SK & Sekretariat */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <article className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-8">
          <div className="space-y-2">
            <h2 className="font-serif text-xl font-bold text-slate-950">
              Visi Lembaga
            </h2>
            <p className="text-sm leading-relaxed text-slate-700 sm:text-base">
              {vision}
            </p>
          </div>

          <div className="space-y-3 border-t border-slate-100 pt-6">
            <h2 className="font-serif text-xl font-bold text-slate-950">
              Misi Strategis
            </h2>
            <ul className="space-y-2.5">
              {missions.map((mission) => (
                <li
                  key={mission}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700"
                >
                  <CheckCircle2
                    size={16}
                    className="mt-0.5 shrink-0 text-emerald-700"
                    aria-hidden="true"
                  />
                  <span>{mission}</span>
                </li>
              ))}
            </ul>
          </div>
        </article>

        <aside className="space-y-5 rounded-2xl border border-emerald-900/15 bg-emerald-950 p-6 text-white sm:p-8 lg:col-span-4">
          <div className="space-y-2">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
              <FileBadge size={15} aria-hidden="true" />
              <span>Legalitas &amp; SK Kepengurusan</span>
            </p>
            <p className="text-sm font-semibold leading-relaxed text-white">
              {profile?.skNumber ?? "SK PCNU Kota Tangerang"}
            </p>
          </div>

          <div className="space-y-2 border-t border-white/15 pt-5">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
              <MapPin size={15} aria-hidden="true" />
              <span>Sekretariat Resmi</span>
            </p>
            <p className="text-xs leading-relaxed text-emerald-100/90">
              {profile?.secretariatAddress ??
                "Gedung PCNU Kota Tangerang, Cikokol, Kota Tangerang"}
            </p>
            <p className="text-xs text-emerald-200">
              Email: {profile?.email ?? "sekretariat@ltmnukotatangerang.com"}
            </p>
            <p className="text-xs text-emerald-200">
              Telp: {profile?.phone ?? "(021) 5579-0000"}
            </p>
          </div>
        </aside>
      </section>

      {/* Struktur Kepengurusan */}
      <section aria-labelledby="board-heading" className="space-y-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-800">
            Struktur Organisasi
          </p>
          <h2
            id="board-heading"
            className="mt-1 font-serif text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl"
          >
            Susunan Pengurus PC LTMNU Kota Tangerang
          </h2>
        </div>
        <BoardMemberFilter members={members} />
      </section>

      {/* Bagan Struktur Organisasi (Mermaid) */}
      <OrgStructureMermaidCard
        organizationName={orgName}
        boardMembers={members}
        subtitle="Visualisasi hierarki kepengurusan resmi PC LTMNU Kota Tangerang."
      />
    </main>
  );
}
