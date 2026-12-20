import type { TakmirDigitalSectionRecord } from "@/modules/settings/domain/interfaces/TakmirDigitalSectionInterfaces";
import { TakmirDigitalView } from "@/sections/settings/organisms/TakmirDigitalView";

interface TakmirDigitalSectionProps {
  readonly section: TakmirDigitalSectionRecord | null;
}

export function TakmirDigitalSection({ section }: TakmirDigitalSectionProps) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold tracking-tight text-slate-950">
          Kelola Section TakmirDigital
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Edit informasi, ilustrasi di sisi kiri, tombol ajakan, serta tampilkan
          atau sembunyikan section TakmirDigital di halaman Serambi publik.
        </p>
      </div>
      <TakmirDigitalView section={section} />
    </div>
  );
}
