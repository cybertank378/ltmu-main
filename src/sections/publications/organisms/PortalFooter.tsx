"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/shared-ui/components/Button";

export function PortalFooter() {
  const router = useRouter();

  return (
    <footer className="mt-16 border-t border-slate-200 bg-ltmnu-950 text-emerald-100">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-12 sm:px-6 md:grid-cols-3 lg:px-8">
        <div className="space-y-2">
          <p className="text-sm font-bold tracking-tight text-white">
            PC LTMNU Kota Tangerang
          </p>
          <p className="text-xs leading-relaxed text-emerald-100/80">
            Lembaga Takmir Masjid Nahdlatul Ulama Kota Tangerang — Penguatan
            Idarah, Imarah, Riayah, dan Digitalisasi Masjid se-Kota Tangerang.
          </p>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
            Navigasi Ekosistem
          </p>
          <div className="flex flex-col items-start gap-1">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="px-0 text-emerald-100 hover:bg-transparent hover:text-white"
              onClick={() => router.push("/id")}
            >
              Profil Lembaga (ID)
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="px-0 text-emerald-100 hover:bg-transparent hover:text-white"
              onClick={() => router.push("/en")}
            >
              Institutional Profile (EN)
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="px-0 text-emerald-100 hover:bg-transparent hover:text-white"
              onClick={() => router.push("/tv")}
            >
              Display TV Masjid 16:9
            </Button>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
            Akses Pengurus
          </p>
          <p className="text-xs text-emerald-100/80">
            Single Sign-On aktif lintas domain{" "}
            <span className="font-mono text-white">
              .ltmnukotatangerang.com
            </span>
          </p>
          <div className="pt-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="border-white/30 bg-white/10 text-white hover:bg-white/20"
              onClick={() => router.push("/login")}
            >
              Masuk Portal &amp; Takmir Digital
            </Button>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 px-4 py-4 text-center text-xs text-emerald-100/70">
        © 2026 LTMNU Kota Tangerang • Portal Resmi &amp; Ekosistem Takmir
        Digital
      </div>
    </footer>
  );
}
