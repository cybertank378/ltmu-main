import { CheckCircle2, FileBadge, MapPin } from "lucide-react";
import type { BoardMemberRecord } from "@/modules/organization/domain/interfaces/BoardMemberInterfaces";
import type { OrganizationProfileRecord } from "@/modules/organization/domain/interfaces/OrganizationProfileInterfaces";
import { tryParseTiptapDoc } from "@/modules/organization/domain/value-objects/orgRichText";
import { RichTextRenderer } from "@/sections/editorial/atoms/RichTextRenderer";
import { Breadcrumb } from "@/sections/landing/molecules/Breadcrumb";
import { OrgStructureChart } from "@/sections/organization/molecules/OrgStructureChart";
import { BoardMemberFilter } from "@/sections/organization/organisms/BoardMemberFilter";

interface OrgProfilePublicSectionProps {
  readonly profile: OrganizationProfileRecord | null;
  readonly members: readonly BoardMemberRecord[];
}

export function OrgProfilePublicSection({
  profile,
  members,
}: OrgProfilePublicSectionProps) {
  const orgName = profile?.name ?? "LTMNU Kota Tangerang";
  const visionText =
    profile?.vision ??
    "Terwujudnya ekosistem masjid Nahdlatul Ulama yang tertata, makmur, terawat, mandiri, inklusif dan berdaya sebagai pusat peribadatan, dakwah, pendidikan, pemberdayaan umat dan peradaban masyarakat.";
  const visionDoc = tryParseTiptapDoc(visionText);

  const rawMissions =
    profile && profile.missionJson.length > 0
      ? profile.missionJson
      : [
          "Memperkuat tata kelola kelembagaan dan administrasi masjid melalui pendataan, pemetaan, standardisasi, penguatan manajemen, serta digitalisasi pengelolaan masjid.",
          "Mengembangkan dakwah, pendidikan, dan pembinaan keagamaan melalui penguatan kapasitas imam, khatib, guru ngaji, kader, remaja masjid, serta pengembangan kegiatan pendidikan dan literasi.",
        ];
  const missionDoc =
    rawMissions.length === 1 ? tryParseTiptapDoc(rawMissions[0]) : null;

  const rawGoals = profile?.strategicGoalsJson ?? [];
  const goalsDoc =
    rawGoals.length === 1 ? tryParseTiptapDoc(rawGoals[0]) : null;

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

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <article
          className={`min-w-0 space-y-6 overflow-hidden break-words rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 ${
            rawGoals.length > 0 ? "lg:col-span-7" : "lg:col-span-12"
          }`}
        >
          <div className="space-y-2">
            <h2 className="font-serif text-xl font-bold text-slate-950">
              Visi Lembaga
            </h2>
            {visionDoc ? (
              <RichTextRenderer content={visionDoc} />
            ) : (
              <p className="text-sm leading-relaxed text-slate-700 sm:text-base">
                {visionText}
              </p>
            )}
          </div>

          <div className="space-y-3 border-t border-slate-100 pt-6">
            <h2 className="font-serif text-xl font-bold text-slate-950">
              Misi Lembaga
            </h2>
            {missionDoc ? (
              <RichTextRenderer content={missionDoc} />
            ) : (
              <ul className="space-y-2.5">
                {rawMissions.map((mission) => (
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
            )}
          </div>
        </article>

        {/* 8 Tujuan Strategis di sebelah KANAN */}
        {rawGoals.length > 0 ? (
          <aside
            aria-labelledby="strategic-goals-heading"
            className="min-w-0 space-y-4 overflow-hidden break-words rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-6 sm:p-8 lg:col-span-5"
          >
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-emerald-800">
                Arah Pencapaian Misi
              </p>
              <h2
                id="strategic-goals-heading"
                className="mt-1 font-serif text-xl font-bold tracking-tight text-slate-950"
              >
                8 Tujuan Strategis
              </h2>
            </div>

            {goalsDoc ? (
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <RichTextRenderer content={goalsDoc} />
              </div>
            ) : (
              <ol className="space-y-2.5">
                {rawGoals.map((goal, index) => (
                  <li
                    key={goal}
                    className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-3.5"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-emerald-900 font-mono text-[11px] font-bold text-amber-300">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="text-sm leading-relaxed text-slate-700">
                      {goal}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </aside>
        ) : null}
      </section>

      {/* Legalitas & SK Kepengurusan di bawah (1 row, 2 kolom) */}
      <section className="grid grid-cols-1 gap-6 overflow-hidden break-words rounded-2xl border border-emerald-900/15 bg-emerald-950 p-6 text-white sm:p-8 md:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
            <FileBadge size={15} className="shrink-0" aria-hidden="true" />
            <span>Legalitas &amp; SK Kepengurusan</span>
          </p>
          <p className="text-sm font-semibold leading-relaxed text-white sm:text-base">
            {profile?.skNumber ?? "SK PCNU Kota Tangerang"}
          </p>
        </div>

        <div className="min-w-0 space-y-2 border-t border-white/15 pt-5 md:border-t-0 md:border-l md:pt-0 md:pl-8">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
            <MapPin size={15} className="shrink-0" aria-hidden="true" />
            <span>Sekretariat Resmi</span>
          </p>
          <p className="text-sm leading-relaxed text-emerald-100/90">
            {profile?.secretariatAddress ??
              "Jl. Irigasi Sipon, Kel. Cipondoh, Kec. Cipondoh, Kota Tangerang"}
          </p>
          <p className="break-all text-xs text-emerald-200 sm:break-words">
            Email: {profile?.email ?? "sekretariat@ltmnukotatangerang.com"}
          </p>
          <p className="text-xs text-emerald-200">
            Telp: {profile?.phone ?? "0852 1869 8609"}
          </p>
        </div>
      </section>

      <section aria-labelledby="board-heading" className="space-y-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-800">
            Struktur Organisasi
          </p>
          <h2
            id="board-heading"
            className="mt-1 font-serif text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl"
          >
            Susunan Pengurus LTMNU Kota Tangerang
          </h2>
        </div>
        <BoardMemberFilter members={members} />
      </section>

      <OrgStructureChart
        organizationName={orgName}
        periodLabel="Masa Khidmat 2026–2031"
        boardMembers={members}
        subtitle="Visualisasi hierarki kepengurusan resmi LTMNU Kota Tangerang."
      />
    </main>
  );
}
