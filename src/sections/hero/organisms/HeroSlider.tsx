"use client";

import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { HeroSlideRecord } from "@/modules/hero/domain/interfaces/HeroSlideInterfaces";
import { Button } from "@/shared-ui/components/Button";

interface HeroSliderProps {
  readonly slides: readonly HeroSlideRecord[];
}

interface RenderSlide {
  readonly id: string;
  readonly title: string;
  readonly subtitle: string;
  readonly imageUrl: string | null;
  readonly imageAlt: string;
  readonly ctaLabel: string;
  readonly ctaHref: string;
}

const FALLBACK_SLIDES: readonly RenderSlide[] = [
  {
    id: "fallback-1",
    title: "Memakmurkan Masjid, Menyejahterakan Umat di Kota Tangerang",
    subtitle:
      "Sinergi PC LTMNU Kota Tangerang bersama takmir di 13 kecamatan dan 104 kelurahan dalam penguatan Idarah, Imarah, dan Riayah.",
    imageUrl: null,
    imageAlt: "Portal Resmi PC LTMNU Kota Tangerang",
    ctaLabel: "Lihat Program Prioritas",
    ctaHref: "/program/kegiatan",
  },
  {
    id: "fallback-2",
    title: "Crowdfunding Kemakmuran Masjid & Kafalah Marbot",
    subtitle:
      "Salurkan infaq terbaik untuk pengadaan sarana ibadah, sanitasi ramah lansia, dan kesejahteraan marbot secara terverifikasi.",
    imageUrl: null,
    imageAlt: "Crowdfunding Kemakmuran Masjid LTMNU",
    ctaLabel: "Jelajahi Crowdfunding",
    ctaHref: "/program/crowdfunding",
  },
  {
    id: "fallback-3",
    title: "Transparansi Kas Masjid & Publikasi Khutbah Jumat",
    subtitle:
      "Akses laporan buku kas terbuka lengkap dengan bukti struk serta arsip naskah khutbah dan dokumentasi kegiatan LTMNU.",
    imageUrl: null,
    imageAlt: "Transparansi Keuangan LTMNU",
    ctaLabel: "Cek Laporan Keuangan",
    ctaHref: "/program/keuangan",
  },
];

export function HeroSlider({ slides }: HeroSliderProps) {
  const router = useRouter();
  const items: readonly RenderSlide[] =
    slides.length > 0
      ? slides.map((s) => ({
          id: s.id,
          title: s.title,
          subtitle: s.subtitle,
          imageUrl: s.imageUrl || null,
          imageAlt: s.imageAlt,
          ctaLabel: s.ctaLabel || "Selengkapnya",
          ctaHref: s.ctaHref || "/program/kegiatan",
        }))
      : FALLBACK_SLIDES;

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused || items.length <= 1) {
      return;
    }
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % items.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [isPaused, items.length]);

  const current = items[activeIndex % items.length] ?? items[0];

  function goPrev() {
    setActiveIndex((prev) => (prev - 1 + items.length) % items.length);
  }

  function goNext() {
    setActiveIndex((prev) => (prev + 1) % items.length);
  }

  return (
    <section
      aria-label="Sorotan Utama LTMNU Kota Tangerang"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative overflow-hidden border-b border-emerald-900/15 bg-emerald-950 text-white"
    >
      {current.imageUrl ? (
        <div className="absolute inset-0 opacity-25">
          <Image
            src={current.imageUrl}
            alt={current.imageAlt}
            fill
            unoptimized
            className="object-cover"
          />
        </div>
      ) : null}

      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="max-w-3xl space-y-5">
          <p className="inline-flex items-center rounded-full border border-amber-300/40 bg-amber-400/10 px-3 py-1 text-xs font-semibold tracking-wide text-amber-300">
            PC LTMNU Kota Tangerang • 13 Kecamatan &amp; 104 Kelurahan
          </p>
          <h1 className="font-serif text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
            {current.title}
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-emerald-100/90 sm:text-base">
            {current.subtitle}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button
              type="button"
              size="lg"
              rightIcon={ArrowRight}
              onClick={() => router.push(current.ctaHref)}
              className="bg-amber-400 text-emerald-950 hover:bg-amber-300"
            >
              {current.ctaLabel}
            </Button>
            <Button
              type="button"
              size="lg"
              variant="outline"
              onClick={() => router.push("/profil")}
              className="border-white/30 bg-white/10 text-white hover:bg-white/20"
            >
              Tentang Lembaga
            </Button>
          </div>
        </div>

        {items.length > 1 ? (
          <div className="mt-10 flex items-center justify-between gap-4 border-t border-white/15 pt-5">
            <div className="flex items-center gap-2">
              {items.map((slide, idx) => (
                <Button
                  key={slide.id}
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-label={`Pilih slide ${idx + 1}`}
                  onClick={() => setActiveIndex(idx)}
                  className={`h-2.5 min-w-0 rounded-full p-0 transition-all ${
                    idx === activeIndex
                      ? "w-8 bg-amber-400 hover:bg-amber-300"
                      : "w-2.5 bg-white/35 hover:bg-white/60"
                  }`}
                >
                  <span className="sr-only">Slide {idx + 1}</span>
                </Button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                aria-label="Slide sebelumnya"
                onClick={goPrev}
                className="border-white/25 bg-white/10 text-white hover:bg-white/20"
              >
                <ChevronLeft size={16} />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                aria-label="Slide berikutnya"
                onClick={goNext}
                className="border-white/25 bg-white/10 text-white hover:bg-white/20"
              >
                <ChevronRight size={16} />
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
