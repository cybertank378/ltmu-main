import { MapPin } from "lucide-react";
import type { Metadata } from "next";
import {
  getCachedActivitySchedules,
  getCachedPriorityPrograms,
} from "@/libs/publicCachedQueries";
import { RichTextRenderer } from "@/sections/editorial/atoms/RichTextRenderer";
import { Breadcrumb } from "@/sections/landing/molecules/Breadcrumb";
import { AgendaFilterTabs } from "@/sections/program/organisms/AgendaFilterTabs";

export const metadata: Metadata = {
  title: "Program Prioritas & Agenda Kegiatan | LTMNU Kota Tangerang",
  description:
    "Daftar program prioritas kemakmuran masjid serta agenda kegiatan harian dan bulanan PC LTMNU Kota Tangerang di 13 kecamatan.",
};

export default async function ProgramKegiatanPage() {
  const [programs, schedules] = await Promise.all([
    getCachedPriorityPrograms(),
    getCachedActivitySchedules(),
  ]);

  return (
    <main className="mx-auto max-w-7xl space-y-12 px-4 py-10 sm:px-6 lg:px-8">
      <div className="space-y-4">
        <Breadcrumb
          items={[
            { label: "Program" },
            { label: "Program Prioritas & Agenda Kegiatan" },
          ]}
        />
        <div className="max-w-3xl space-y-2">
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-800">
            Program &amp; Jadwal Wilayah
          </p>
          <h1 className="font-serif text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Program Prioritas &amp; Agenda Kegiatan LTMNU
          </h1>
          <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
            Pantau capaian program kerja strategis serta jadwal kegiatan harian
            dan bulanan masjid di seluruh 13 kecamatan Kota Tangerang.
          </p>
        </div>
      </div>

      {/* Daftar Lengkap Program Prioritas */}
      <section aria-labelledby="all-programs-heading" className="space-y-6">
        <h2
          id="all-programs-heading"
          className="font-serif text-2xl font-bold tracking-tight text-slate-950"
        >
          Daftar Lengkap Program Prioritas
        </h2>

        {programs.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">
            Belum ada program prioritas yang dipublikasikan.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {programs.map((program) => (
              <article
                key={program.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                      {program.status === "ONGOING"
                        ? "Sedang Berjalan"
                        : program.status === "UPCOMING"
                          ? "Akan Datang"
                          : "Selesai"}
                    </span>
                    <span className="font-mono text-xs font-bold text-amber-700">
                      Capaian {program.progressPercent}%
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-950">
                    {program.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-600">
                    {program.summary}
                  </p>
                  <RichTextRenderer content={program.descriptionJson} />
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-emerald-700"
                      style={{ width: `${program.progressPercent}%` }}
                    />
                  </div>
                </div>
                <p className="mt-4 flex items-center gap-1.5 border-t border-slate-100 pt-3 text-xs font-medium text-slate-500">
                  <MapPin size={13} className="text-emerald-700" />
                  <span>Target Wilayah: {program.targetDistrict}</span>
                </p>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Agenda Harian & Bulanan */}
      <section aria-labelledby="agenda-heading" className="space-y-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-800">
            Jadwal Kegiatan 13 Kecamatan
          </p>
          <h2
            id="agenda-heading"
            className="mt-1 font-serif text-2xl font-bold tracking-tight text-slate-950"
          >
            Agenda Kegiatan Harian &amp; Bulanan
          </h2>
        </div>
        <AgendaFilterTabs schedules={schedules} />
      </section>
    </main>
  );
}
