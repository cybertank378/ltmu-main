"use client";

import { ArrowRight, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import type { PublicDashboardSummaryDTO } from "@/modules/publications/application/services/PublicPortalService";
import { Button } from "@/shared-ui/components/Button";

interface PortalHeroSectionProps {
  readonly summary: PublicDashboardSummaryDTO;
}

export function PortalHeroSection({ summary }: PortalHeroSectionProps) {
  const router = useRouter();

  return (
    <section
      aria-labelledby="portal-hero-heading"
      className="border-b border-slate-200 bg-white"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-16">
        {/* Left: Institutional Narrative & Primary Actions */}
        <div className="space-y-6 lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-md border border-ltmnu-800/20 bg-ltmnu-50 px-3 py-1.5 text-xs font-semibold text-ltmnu-900">
            <ShieldCheck size={15} aria-hidden="true" />
            <span>Portal Resmi PC LTMNU Kota Tangerang</span>
          </div>

          <h1
            id="portal-hero-heading"
            className="font-serif text-3xl font-bold leading-[1.15] tracking-tight text-slate-950 sm:text-5xl"
          >
            Tata Kelola &amp; Ekosistem Digital Kemakmuran Masjid Kota Tangerang
          </h1>

          <p className="max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Menyatukan pendataan resmi masjid di 13 kecamatan, bursa hibah
            sarana ibadah antar-masjid, publikasi dakwah, serta layanan
            subdomain keuangan transparan yang terhubung Single Sign-On dengan
            Takmir Digital.
          </p>

          <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
            <Button
              type="button"
              size="lg"
              rightIcon={ArrowRight}
              onClick={() => router.push("/login")}
            >
              Masuk SSO Takmir Digital
            </Button>
            <Button
              type="button"
              size="lg"
              variant="outline"
              onClick={() => router.push("/#directory-heading")}
            >
              Jelajahi Direktori Masjid
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-slate-200 pt-5 text-xs font-medium text-slate-500">
            <span>Standar Keamanan ISO/IEC 27001:2022</span>
            <span>•</span>
            <span>Terintegrasi Takmir Digital</span>
            <span>•</span>
            <span>Transparansi Kas Multi-Dompet</span>
          </div>
        </div>

        {/* Right: Institutional Live Data Architecture Panel */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-ltmnu-900 bg-ltmnu-950 p-6 text-white shadow-sm sm:p-8">
            <div className="flex items-center justify-between border-b border-white/15 pb-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-amber-300">
                  Cakupan Administratif
                </p>
                <p className="mt-1 text-2xl font-bold tracking-tight">
                  {summary.totalDistricts} Kecamatan • {summary.totalVillages}{" "}
                  Kelurahan
                </p>
              </div>
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            </div>

            <dl className="mt-6 grid grid-cols-2 gap-4">
              <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                <dt className="text-xs text-emerald-100/75">Masjid Terdata</dt>
                <dd className="mt-1.5 font-mono text-2xl font-bold text-white">
                  {summary.totalMasjids}
                </dd>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                <dt className="text-xs text-emerald-100/75">Mushola Terdata</dt>
                <dd className="mt-1.5 font-mono text-2xl font-bold text-white">
                  {summary.totalMusholas}
                </dd>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                <dt className="text-xs text-emerald-100/75">
                  Standar Fasilitas
                </dt>
                <dd className="mt-1.5 font-mono text-2xl font-bold text-amber-300">
                  {summary.totalFacilitiesMaster}
                </dd>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                <dt className="text-xs text-emerald-100/75">
                  Indikator Idarah–Riayah
                </dt>
                <dd className="mt-1.5 font-mono text-2xl font-bold text-emerald-300">
                  {summary.totalIndicatorsMaster}
                </dd>
              </div>
            </dl>

            <div className="mt-6 flex items-center justify-between rounded-xl bg-white/10 px-4 py-3 text-xs">
              <span className="font-medium text-emerald-100">
                Subdomain Premium Masjid
              </span>
              <span className="font-mono font-semibold text-amber-300">
                *.ltmnukotatangerang.com
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
