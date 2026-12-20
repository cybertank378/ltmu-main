"use client";

import { ArrowRight, Layers, MapPin } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { PriorityProgramRecord } from "@/modules/program/domain/interfaces/PriorityProgramInterfaces";
import { Button } from "@/shared-ui/components/Button";
import { Modal } from "@/shared-ui/components/Modal";

interface HomePriorityProgramsProps {
  readonly programs: readonly PriorityProgramRecord[];
}

type FilterTab = "ALL" | "ONGOING" | "UPCOMING";

export function HomePriorityPrograms({ programs }: HomePriorityProgramsProps) {
  const router = useRouter();
  const [tab, setTab] = useState<FilterTab>("ALL");
  const [selectedProgram, setSelectedProgram] =
    useState<PriorityProgramRecord | null>(null);

  const filtered =
    tab === "ALL" ? programs : programs.filter((p) => p.status === tab);

  return (
    <section aria-labelledby="home-programs-heading" className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-800">
            Program Strategis
          </p>
          <h2
            id="home-programs-heading"
            className="mt-1 font-serif text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl"
          >
            Program Prioritas Kemakmuran Masjid
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant={tab === "ALL" ? "primary" : "outline"}
            onClick={() => setTab("ALL")}
          >
            Semua
          </Button>
          <Button
            type="button"
            size="sm"
            variant={tab === "ONGOING" ? "primary" : "outline"}
            onClick={() => setTab("ONGOING")}
          >
            Sedang Berjalan
          </Button>
          <Button
            type="button"
            size="sm"
            variant={tab === "UPCOMING" ? "primary" : "outline"}
            onClick={() => setTab("UPCOMING")}
          >
            Akan Datang
          </Button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">
          Program prioritas pada kategori ini sedang dalam pembaruan oleh
          pengurus LTMNU.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.slice(0, 6).map((program) => (
            <article
              key={program.id}
              className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-slate-100 bg-emerald-950/5">
                {program.coverImageUrl ? (
                  <>
                    <Image
                      src={program.coverImageUrl}
                      alt=""
                      aria-hidden="true"
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="scale-110 object-cover opacity-40 blur-lg"
                    />
                    <Image
                      src={program.coverImageUrl}
                      alt={program.coverImageAlt ?? program.title}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-contain"
                    />
                  </>
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-emerald-50 to-slate-100 text-emerald-700/60">
                    <Layers size={32} aria-hidden="true" />
                  </div>
                )}
              </div>

              <div className="flex flex-1 flex-col justify-between p-6">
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
                      {program.progressPercent}%
                    </span>
                  </div>
                  <h3 className="line-clamp-2 break-words text-base font-bold text-slate-950">
                    {program.title}
                  </h3>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-emerald-700 transition-all"
                      style={{ width: `${program.progressPercent}%` }}
                    />
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                    <MapPin size={13} className="text-emerald-700" />
                    {program.targetDistrict}
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    rightIcon={ArrowRight}
                    onClick={() => setSelectedProgram(program)}
                    className="px-1 text-xs text-emerald-800"
                  >
                    Detail
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={selectedProgram !== null}
        title={selectedProgram?.title ?? "Detail Program Prioritas"}
        size="lg"
        onClose={() => setSelectedProgram(null)}
      >
        {selectedProgram ? (
          <div className="space-y-5">
            {selectedProgram.coverImageUrl ? (
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                <Image
                  src={selectedProgram.coverImageUrl}
                  alt={selectedProgram.coverImageAlt ?? selectedProgram.title}
                  fill
                  unoptimized
                  sizes="(max-width: 768px) 100vw, 680px"
                  className="object-contain"
                />
              </div>
            ) : null}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800">
                {selectedProgram.status === "ONGOING"
                  ? "Sedang Berjalan"
                  : selectedProgram.status === "UPCOMING"
                    ? "Akan Datang"
                    : "Selesai"}
              </span>
              <span className="font-mono text-xs font-bold text-amber-700">
                Capaian: {selectedProgram.progressPercent}%
              </span>
            </div>

            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-emerald-700 transition-all"
                style={{ width: `${selectedProgram.progressPercent}%` }}
              />
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Deskripsi Kegiatan
              </p>
              <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
                {selectedProgram.summary}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <MapPin size={14} className="text-emerald-700" />
                {selectedProgram.targetDistrict}
              </span>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setSelectedProgram(null)}
                >
                  Tutup
                </Button>
                <Button
                  type="button"
                  size="sm"
                  rightIcon={ArrowRight}
                  onClick={() => {
                    setSelectedProgram(null);
                    router.push("/program/kegiatan");
                  }}
                >
                  Semua Program &amp; Agenda
                </Button>
              </div>
            </div>
          </div>
        ) : null}
      </Modal>
    </section>
  );
}
