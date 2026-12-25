import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  getCachedActivitySchedules,
  getCachedPriorityPrograms,
} from "@/libs/publicCachedQueries";
import { ProgramPublicSection } from "@/sections/program/pages/ProgramPublicSection";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Program Prioritas & Agenda Kegiatan",
    description:
      "Daftar program prioritas kemakmuran masjid serta agenda kegiatan harian dan bulanan LTMNU Kota Tangerang di 13 kecamatan.",
    alternates: { canonical: "/program/kegiatan" },
    openGraph: {
      title: "Program Prioritas & Agenda Kegiatan | LTMNU Kota Tangerang",
      description:
        "Daftar program prioritas kemakmuran masjid serta agenda kegiatan harian dan bulanan LTMNU Kota Tangerang di 13 kecamatan.",
      url: "https://www.ltmnukotatangerang.com/program/kegiatan",
    },
  };
}

export default async function ProgramKegiatanPage() {
  const [programs, schedules] = await Promise.all([
    getCachedPriorityPrograms(),
    getCachedActivitySchedules(),
  ]);

  const breadcrumbSchema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Beranda",
        item: "https://www.ltmnukotatangerang.com",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Program & Agenda",
        item: "https://www.ltmnukotatangerang.com/program/kegiatan",
      },
    ],
  };

  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      <ProgramPublicSection programs={programs} schedules={schedules} />
    </>
  );
}
