import Link from "next/link";
import { ContentView } from "@/sections/content/organisms/ContentView";

export function ContentSection() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold tracking-tight text-slate-950">
          Manajemen Konten Frontend
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Menu ini khusus untuk mengelola{" "}
          <strong>halaman statis / section dinamis</strong> frontend beserta isi
          konten, status tayang, bahasa, SEO, dan riwayat soft-delete/restore.
          Untuk artikel dan berita, silakan kelola di menu{" "}
          <Link
            href="/dashboard/publikasi"
            className="font-semibold text-emerald-800 underline underline-offset-2 hover:text-emerald-950"
          >
            Publikasi &amp; SEO
          </Link>
          .
        </p>
      </div>
      <ContentView />
    </div>
  );
}
