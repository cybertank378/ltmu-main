import type { Metadata } from "next";
import {
  getCachedActivitySchedules,
  getCachedPriorityPrograms,
} from "@/libs/publicCachedQueries";
import { ProgramPublicSection } from "@/sections/program/pages/ProgramPublicSection";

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

  return <ProgramPublicSection programs={programs} schedules={schedules} />;
}
