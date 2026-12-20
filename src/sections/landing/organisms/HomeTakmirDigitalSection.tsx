"use client";

import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import type { TakmirDigitalSectionRecord } from "@/modules/settings/domain/interfaces/TakmirDigitalSectionInterfaces";
import { Button } from "@/shared-ui/components/Button";

interface HomeTakmirDigitalSectionProps {
  readonly section: TakmirDigitalSectionRecord | null;
}

export function HomeTakmirDigitalSection({
  section,
}: HomeTakmirDigitalSectionProps) {
  const router = useRouter();

  if (!section || !section.isPublished) {
    return null;
  }

  const isExternal =
    section.ctaHref.startsWith("https://") ||
    section.ctaHref.startsWith("http://");

  const illustrationSrc =
    section.imageUrl ?? "/images/takmir-digital-illustration.jpg";

  return (
    <section
      aria-labelledby="takmir-digital-heading"
      className="relative overflow-hidden border-b border-emerald-200/50 bg-gradient-to-br from-emerald-50 via-white to-teal-50/70 text-slate-900"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(251,191,36,0.14),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(16,185,129,0.14),transparent_55%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-emerald-300/30 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -bottom-24 h-80 w-80 rounded-full bg-amber-300/25 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Ilustrasi gambar glassmorphism di sebelah KIRI */}
          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-lg rounded-3xl border border-white/80 bg-white/60 p-3 shadow-xl shadow-emerald-950/10 ring-1 ring-emerald-900/5 backdrop-blur-md">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-white/70 bg-white/70">
                <Image
                  src={illustrationSrc}
                  alt={
                    section.imageAlt ??
                    `Ilustrasi ${section.title} LTMNU Kota Tangerang`
                  }
                  fill
                  unoptimized
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover object-center transition-transform duration-700 hover:scale-[1.02]"
                />
              </div>
              <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl border border-white/80 bg-white/70 px-4 py-2.5 backdrop-blur-md">
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-ltmnu-950">
                    {section.badgeTitle}
                  </p>
                  <p className="truncate text-[11px] text-slate-600">
                    {section.badgeSubtitle}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-ltmnu-800">
                  Live
                </span>
              </div>
            </div>
          </div>

          {/* Informasi & CTA di sebelah KANAN */}
          <div className="min-w-0 space-y-5 lg:col-span-7">
            <div className="inline-flex max-w-full flex-wrap items-center gap-x-2 gap-y-0.5 rounded-full border border-ltmnu-200 bg-ltmnu-50 px-3.5 py-1 text-xs font-semibold text-ltmnu-800">
              <span>{section.badgeTitle}</span>
              <span aria-hidden="true" className="text-ltmnu-300">
                •
              </span>
              <span className="font-normal text-slate-600">
                {section.badgeSubtitle}
              </span>
            </div>

            <div className="space-y-2">
              <h2
                id="takmir-digital-heading"
                className="break-words font-serif text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl"
              >
                {section.title}
              </h2>
              <p className="break-words text-base font-medium italic text-ltmnu-800 sm:text-lg">
                {section.tagline}
              </p>
            </div>

            <p className="max-w-2xl break-words text-sm leading-relaxed text-slate-600 sm:text-base">
              {section.description}
            </p>

            <div className="pt-2">
              {isExternal ? (
                <a
                  href={section.ctaHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-ltmnu-800 px-6 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-sm transition hover:bg-ltmnu-900"
                >
                  <span>{section.ctaLabel}</span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              ) : (
                <Button
                  type="button"
                  size="lg"
                  rightIcon={ArrowUpRight}
                  onClick={() => router.push(section.ctaHref)}
                  className="rounded-full bg-ltmnu-800 px-6 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-sm hover:bg-ltmnu-900"
                >
                  {section.ctaLabel}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
