import type { Metadata } from "next";
import { PublicDirectoryExplorer } from "@/sections/directory/organisms/PublicDirectoryExplorer";
import { Breadcrumb } from "@/sections/landing/molecules/Breadcrumb";

export const metadata: Metadata = {
  title: "Direktori Masjid & Mushola | LTMNU Kota Tangerang",
  description:
    "Pencarian direktori masjid dan mushola terverifikasi PC LTMNU di 13 kecamatan dan 104 kelurahan Kota Tangerang.",
};

export default function DirektoriPublikPage() {
  return (
    <main className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="space-y-3">
        <Breadcrumb items={[{ label: "Direktori Masjid" }]} />
        <h1 className="font-serif text-3xl font-bold tracking-tight text-slate-950">
          Direktori Masjid &amp; Mushola Kota Tangerang
        </h1>
        <p className="max-w-2xl text-sm text-slate-600">
          Jelajahi data pemetaan masjid dan mushola binaan PC LTMNU Kota
          Tangerang serta unduh laporan direktori dalam format CSV.
        </p>
      </div>
      <PublicDirectoryExplorer />
    </main>
  );
}
