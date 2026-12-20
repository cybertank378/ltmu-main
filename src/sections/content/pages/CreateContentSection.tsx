import { CreateContentView } from "@/sections/content/organisms/CreateContentView";

export function CreateContentSection() {
  return (
    <div className="space-y-6">
      <h1 className="font-serif text-2xl font-bold tracking-tight text-slate-950">
        Buat Konten Frontend Baru
      </h1>
      <CreateContentView />
    </div>
  );
}
