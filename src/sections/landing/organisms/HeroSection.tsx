"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/shared-ui/components/Button";

interface HeroSectionProps {
  readonly content: Record<string, unknown>;
}

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

export function HeroSection({ content }: HeroSectionProps) {
  const router = useRouter();
  const eyebrow = asString(content.eyebrow, "LTMNU Kota Tangerang");
  const heading = asString(content.heading);
  const subtitle = asString(content.subtitle);
  const ctaLabel = asString(content.ctaLabel, "Masuk SSO");
  const ctaPath = asString(content.ctaPath, "/login");

  return (
    <section className="rounded-2xl border border-ltmnu-900/15 bg-ltmnu-950 px-6 py-12 text-white sm:px-10 lg:py-16">
      <p className="text-xs font-semibold uppercase tracking-widest text-emerald-300">
        {eyebrow}
      </p>
      <h1 className="mt-3 max-w-3xl text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
        {heading}
      </h1>
      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-emerald-100/90 sm:text-base">
        {subtitle}
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button type="button" size="lg" onClick={() => router.push(ctaPath)}>
          {ctaLabel}
        </Button>
        <Button
          type="button"
          size="lg"
          variant="outline"
          className="border-white/30 bg-white/10 text-white hover:bg-white/20"
          onClick={() => router.push("/")}
        >
          Direktori Publik
        </Button>
      </div>
    </section>
  );
}
