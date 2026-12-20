import { ContentRestorePanel } from "@/sections/content/molecules/ContentRestorePanel";
import { ContentView } from "@/sections/content/organisms/ContentView";

export function ContentSection() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold tracking-tight text-slate-950">
          Manajemen Konten Frontend
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Kelola halaman konten dinamis frontend beserta status tayang, bahasa,
          SEO, dan riwayat soft-delete/restore.
        </p>
      </div>
      <ContentView />
      <ContentRestorePanel />
    </div>
  );
}
