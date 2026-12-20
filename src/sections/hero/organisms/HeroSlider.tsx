"use client";

import Autoplay from "embla-carousel-autoplay";
import useEmblaCarousel from "embla-carousel-react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { HeroSlideRecord } from "@/modules/hero/domain/interfaces/HeroSlideInterfaces";
import { Button } from "@/shared-ui/components/Button";

interface HeroSliderProps {
  readonly slides: readonly HeroSlideRecord[];
}

interface RenderSlide {
  readonly id: string;
  readonly badge: string;
  readonly captionTitle: string;
  readonly captionSubtitle: string;
  readonly title: string;
  readonly subtitle: string;
  readonly imageUrl: string;
  readonly imageAlt: string;
  readonly ctaLabel: string;
  readonly ctaHref: string;
}

const SLIDE_META = [
  {
    badge: "PC LTMNU Kota Tangerang • 13 Kecamatan & 104 Kelurahan",
    captionTitle: "Idarah • Imarah • Riayah",
    captionSubtitle: "Sinergi Kemakmuran Masjid Kota Tangerang",
    fallbackImage: "/images/hero-masjid-illustration.jpg",
  },
  {
    badge: "Gerakan Strategis • Kebersihan & Kenyamanan Masjid",
    captionTitle: "Gerebek Masjid 100 Titik",
    captionSubtitle: "Masjid Bersih, Ibadah Nyaman, Umat Berdaya",
    fallbackImage: "/images/hero-gerebek-masjid.jpg",
  },
  {
    badge: "Filantropi Digital • Akuntabilitas & Transparansi",
    captionTitle: "Infaq & Buku Kas Terbuka",
    captionSubtitle: "Laporan Terverifikasi Bersama Takmir Masjid",
    fallbackImage: "/images/hero-crowdfunding-digital.jpg",
  },
] as const;

const FALLBACK_SLIDES: readonly RenderSlide[] = [
  {
    id: "fallback-1",
    badge: SLIDE_META[0].badge,
    captionTitle: SLIDE_META[0].captionTitle,
    captionSubtitle: SLIDE_META[0].captionSubtitle,
    title: "Penguatan Ekosistem Masjid NU di 13 Kecamatan Kota Tangerang",
    subtitle:
      "Sinergi PC LTMNU bersama pengurus takmir dalam pendataan, pemetaan, standardisasi Idarah, Imarah, dan Riayah untuk memakmurkan masjid secara berkelanjutan.",
    imageUrl: SLIDE_META[0].fallbackImage,
    imageAlt: "Ilustrasi arsitektur masjid modern LTMNU Kota Tangerang",
    ctaLabel: "Lihat Program Prioritas",
    ctaHref: "/program/kegiatan",
  },
  {
    id: "fallback-2",
    badge: SLIDE_META[1].badge,
    captionTitle: SLIDE_META[1].captionTitle,
    captionSubtitle: SLIDE_META[1].captionSubtitle,
    title: "Gerebek Masjid: Gerakan Bersih & Sehat 100 Masjid",
    subtitle:
      "Kolaborasi takmir, relawan, dan jamaah dalam revitalisasi sanitasi, tempat wudhu ramah lansia, serta perawatan halaman masjid agar ibadah semakin nyaman.",
    imageUrl: SLIDE_META[1].fallbackImage,
    imageAlt: "Ilustrasi relawan membersihkan halaman masjid bersama",
    ctaLabel: "Cek Agenda Lapangan",
    ctaHref: "/program/kegiatan",
  },
  {
    id: "fallback-3",
    badge: SLIDE_META[2].badge,
    captionTitle: SLIDE_META[2].captionTitle,
    captionSubtitle: SLIDE_META[2].captionSubtitle,
    title: "Transparansi Crowdfunding & Keuangan Kemakmuran Masjid",
    subtitle:
      "Salurkan infaq pembangunan sarana ibadah dan kafalah marbot melalui sistem pencatatan terverifikasi yang dapat dipantau jamaah secara terbuka.",
    imageUrl: SLIDE_META[2].fallbackImage,
    imageAlt: "Ilustrasi transparansi keuangan digital dan filantropi masjid",
    ctaLabel: "Jelajahi Crowdfunding",
    ctaHref: "/program/crowdfunding",
  },
];

function SlideGlassCard({
  imageUrl,
  imageAlt,
  captionTitle,
  captionSubtitle,
  priority,
  aspectClass,
}: {
  readonly imageUrl: string;
  readonly imageAlt: string;
  readonly captionTitle: string;
  readonly captionSubtitle: string;
  readonly priority: boolean;
  readonly aspectClass: string;
}) {
  return (
    <div className="relative mx-auto w-full rounded-3xl border border-white/20 bg-white/10 p-3 shadow-2xl shadow-black/30 backdrop-blur-md">
      <div
        className={`relative w-full overflow-hidden rounded-2xl border border-white/15 bg-emerald-950/40 ${aspectClass}`}
      >
        <Image
          src={imageUrl}
          alt={imageAlt}
          fill
          unoptimized
          priority={priority}
          sizes="(max-width: 1024px) 100vw, 45vw"
          className="object-cover object-center transition-transform duration-700 hover:scale-[1.03]"
        />
      </div>
      <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl border border-white/15 bg-white/10 px-4 py-2.5 backdrop-blur-md">
        <div className="min-w-0">
          <p className="truncate text-[11px] font-semibold uppercase tracking-wider text-amber-300">
            {captionTitle}
          </p>
          <p className="truncate text-xs text-emerald-50/90">
            {captionSubtitle}
          </p>
        </div>
        <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.8)]" />
      </div>
    </div>
  );
}

export function HeroSlider({ slides }: HeroSliderProps) {
  const router = useRouter();
  const items: readonly RenderSlide[] =
    slides.length > 0
      ? slides.map((s, idx) => {
          const meta = SLIDE_META[idx % SLIDE_META.length];
          return {
            id: s.id,
            badge: meta.badge,
            captionTitle: meta.captionTitle,
            captionSubtitle: meta.captionSubtitle,
            title: s.title,
            subtitle: s.subtitle,
            imageUrl: s.imageUrl || meta.fallbackImage,
            imageAlt: s.imageAlt,
            ctaLabel: s.ctaLabel || "Selengkapnya",
            ctaHref: s.ctaHref || "/program/kegiatan",
          };
        })
      : FALLBACK_SLIDES;

  const autoplayPlugin = useRef(
    Autoplay({
      delay: 5500,
      stopOnInteraction: false,
      stopOnMouseEnter: true,
    }),
  );

  const [emblaRef, emblaApi] = useEmblaCarousel(
    { loop: true, align: "start" },
    items.length > 1 ? [autoplayPlugin.current] : [],
  );

  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!emblaApi) {
      return;
    }

    const onSelect = () => {
      setActiveIndex(emblaApi.selectedScrollSnap());
    };

    onSelect();
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);

    return () => {
      emblaApi.off("select", onSelect);
      emblaApi.off("reInit", onSelect);
    };
  }, [emblaApi]);

  function goPrev() {
    emblaApi?.scrollPrev();
  }

  function goNext() {
    emblaApi?.scrollNext();
  }

  function goToSlide(index: number) {
    emblaApi?.scrollTo(index);
  }

  const activeSlide = items[activeIndex % items.length] ?? items[0];

  return (
    <section
      aria-label="Sorotan Utama LTMNU Kota Tangerang"
      aria-roledescription="carousel"
      className="relative overflow-hidden border-b border-emerald-900/15 bg-gradient-to-br from-emerald-950 via-ltmnu-900 to-emerald-900 text-white"
    >
      {/* Decorative blurred orbs for glassmorphism depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-20 h-80 w-80 rounded-full bg-emerald-400/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 -bottom-24 h-96 w-96 rounded-full bg-amber-400/15 blur-3xl"
      />

      <div className="absolute inset-0 opacity-15 transition-opacity duration-700">
        <Image
          src={activeSlide.imageUrl}
          alt=""
          fill
          unoptimized
          className="object-cover blur-[2px]"
        />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        <div ref={emblaRef} className="overflow-hidden">
          <div className="flex items-center touch-pan-y">
            {items.map((slide, idx) => {
              const layoutVariant = idx % 3;

              return (
                <article
                  key={slide.id}
                  aria-roledescription="slide"
                  aria-label={`${idx + 1} dari ${items.length}`}
                  className="min-w-0 shrink-0 grow-0 basis-full"
                >
                  {layoutVariant === 2 ? (
                    /* Slide 3: Layout 3 kolom — Ilustrasi glassmorphic di TENGAH */
                    <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-8">
                      <div className="min-w-0 space-y-3 lg:col-span-4">
                        <p className="inline-flex max-w-full items-center rounded-full border border-amber-300/40 bg-amber-400/10 px-3 py-1 text-[11px] font-semibold tracking-wide text-amber-300 backdrop-blur-sm">
                          {slide.badge}
                        </p>
                        <h1 className="break-words font-serif text-2xl font-bold leading-tight tracking-tight text-white sm:text-3xl lg:text-4xl">
                          {slide.title}
                        </h1>
                      </div>

                      <div className="lg:col-span-4">
                        <div className="mx-auto max-w-sm">
                          <SlideGlassCard
                            imageUrl={slide.imageUrl}
                            imageAlt={slide.imageAlt}
                            captionTitle={slide.captionTitle}
                            captionSubtitle={slide.captionSubtitle}
                            priority={false}
                            aspectClass="aspect-[4/3]"
                          />
                        </div>
                      </div>

                      <div className="min-w-0 space-y-4 lg:col-span-4">
                        <p className="break-words text-sm leading-relaxed text-emerald-100/90">
                          {slide.subtitle}
                        </p>
                        <div className="flex flex-wrap items-center gap-3">
                          <Button
                            type="button"
                            size="lg"
                            rightIcon={ArrowRight}
                            onClick={() => router.push(slide.ctaHref)}
                            className="bg-amber-400 text-emerald-950 hover:bg-amber-300"
                          >
                            {slide.ctaLabel}
                          </Button>
                          <Button
                            type="button"
                            size="lg"
                            variant="outline"
                            onClick={() => router.push("/program/keuangan")}
                            className="border-white/30 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20"
                          >
                            Buku Kas Terbuka
                          </Button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* Slide 1 (ilustrasi KANAN) & Slide 2 (ilustrasi KIRI) */
                    <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
                      <div
                        className={`min-w-0 space-y-4 lg:col-span-7 ${
                          layoutVariant === 1 ? "lg:order-2" : "lg:order-1"
                        }`}
                      >
                        <p className="inline-flex max-w-full items-center rounded-full border border-amber-300/40 bg-amber-400/10 px-3 py-1 text-xs font-semibold tracking-wide text-amber-300 backdrop-blur-sm">
                          {slide.badge}
                        </p>
                        <h1 className="break-words font-serif text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
                          {slide.title}
                        </h1>
                        <p className="max-w-2xl break-words text-sm leading-relaxed text-emerald-100/90 sm:text-base">
                          {slide.subtitle}
                        </p>
                        <div className="flex flex-wrap items-center gap-3 pt-1">
                          <Button
                            type="button"
                            size="lg"
                            rightIcon={ArrowRight}
                            onClick={() => router.push(slide.ctaHref)}
                            className="bg-amber-400 text-emerald-950 hover:bg-amber-300"
                          >
                            {slide.ctaLabel}
                          </Button>
                          <Button
                            type="button"
                            size="lg"
                            variant="outline"
                            onClick={() => router.push("/profil")}
                            className="border-white/30 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20"
                          >
                            Tentang Lembaga
                          </Button>
                        </div>
                      </div>

                      <div
                        className={`lg:col-span-5 ${
                          layoutVariant === 1 ? "lg:order-1" : "lg:order-2"
                        }`}
                      >
                        <div className="mx-auto max-w-sm lg:max-w-md">
                          <SlideGlassCard
                            imageUrl={slide.imageUrl}
                            imageAlt={slide.imageAlt}
                            captionTitle={slide.captionTitle}
                            captionSubtitle={slide.captionSubtitle}
                            priority={idx === 0}
                            aspectClass="aspect-[4/3]"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>

        {items.length > 1 ? (
          <div className="mt-6 flex items-center justify-between gap-4 border-t border-white/15 pt-4">
            <div className="flex items-center gap-2">
              {items.map((slide, idx) => (
                <Button
                  key={slide.id}
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-label={`Pilih slide ${idx + 1}`}
                  onClick={() => goToSlide(idx)}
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
