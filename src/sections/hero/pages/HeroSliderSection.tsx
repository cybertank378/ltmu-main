import type { HeroSlideRecord } from "@/modules/hero/domain/interfaces/HeroSlideInterfaces";
import { HeroSliderManager } from "@/sections/hero/organisms/HeroSliderManager";

interface HeroSliderSectionProps {
  readonly slides: readonly HeroSlideRecord[];
}

export function HeroSliderSection({ slides }: HeroSliderSectionProps) {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-serif text-2xl font-bold tracking-tight text-slate-950">
          Banner Utama Halaman Depan
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Atur gambar, judul, dan tombol yang tampil bergantian di bagian paling
          atas website.
        </p>
      </div>
      <HeroSliderManager slides={slides} />
    </div>
  );
}
