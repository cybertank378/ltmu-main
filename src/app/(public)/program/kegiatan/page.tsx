import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  buildBreadcrumbJsonLd,
  buildPublicMetadata,
} from "@/core/seo/metadata";
import {
  getCachedActivitySchedules,
  getCachedPriorityPrograms,
} from "@/libs/publicCachedQueries";
import { ProgramPublicSection } from "@/sections/program/pages/ProgramPublicSection";

export const metadata: Metadata = buildPublicMetadata({
  title: "Program Prioritas & Agenda Kegiatan",
  description:
    "Daftar program prioritas kemakmuran masjid serta agenda kegiatan harian dan bulanan LTMNU Kota Tangerang di 13 kecamatan.",
  path: "/program/kegiatan",
});

export default async function ProgramKegiatanPage() {
  const [programs, schedules] = await Promise.all([
    getCachedPriorityPrograms(),
    getCachedActivitySchedules(),
  ]);

  const breadcrumbSchema = buildBreadcrumbJsonLd([
    { name: "Beranda", path: "/" },
    { name: "Program & Agenda", path: "/program/kegiatan" },
  ]);

  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      <ProgramPublicSection programs={programs} schedules={schedules} />
    </>
  );
}
