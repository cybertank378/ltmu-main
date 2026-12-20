"use client";

import { useRouter } from "next/navigation";
import type { SiteSettingRecord } from "@/modules/settings/domain/interfaces/SiteSettingInterfaces";
import { Button } from "@/shared-ui/components/Button";

interface PublicFooterProps {
  readonly setting: SiteSettingRecord | null;
}

export function PublicFooter({ setting }: PublicFooterProps) {
  const router = useRouter();
  const siteName = setting?.siteName ?? "LTMNU Kota Tangerang";
  const address =
    setting?.address ??
    "Gedung PCNU Kota Tangerang, Jl. Jenderal Sudirman, Cikokol, Kota Tangerang";
  const email = setting?.email ?? "sekretariat@ltmnukotatangerang.com";
  const socials = setting?.socialLinksJson ?? {};

  return (
    <footer className="mt-16 border-t border-emerald-900/15 bg-emerald-950 text-emerald-100">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="space-y-3 md:col-span-2">
          <p className="font-serif text-base font-bold text-white">
            {siteName}
          </p>
          <p className="max-w-md text-xs leading-relaxed text-emerald-100/80">
            {address}
          </p>
          <p className="text-xs text-emerald-200">{email}</p>
          <div className="flex flex-wrap gap-3 pt-1 text-xs">
            {Object.entries(socials).map(([platform, url]) => (
              <a
                key={platform}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium capitalize text-amber-300 hover:underline"
              >
                {platform}
              </a>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
            Navigasi Utama
          </p>
          <div className="flex flex-col items-start gap-1">
            {[
              { label: "Serambi", href: "/" },
              { label: "Profil Lembaga", href: "/profil" },
              { label: "Direktori Masjid", href: "/direktori" },
              { label: "Publikasi & Galeri", href: "/publikasi" },
              { label: "Kontak & Daftar Takmir", href: "/kontak" },
            ].map((item) => (
              <Button
                key={item.href}
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => router.push(item.href)}
                className="h-auto px-0 py-1 text-xs text-emerald-100/85 hover:bg-transparent hover:text-white"
              >
                {item.label}
              </Button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
            Program LTMNU
          </p>
          <div className="flex flex-col items-start gap-1">
            {[
              {
                label: "Program Prioritas & Agenda",
                href: "/program/kegiatan",
              },
              {
                label: "Crowdfunding Kemakmuran",
                href: "/program/crowdfunding",
              },
              { label: "Transparansi Keuangan", href: "/program/keuangan" },
              { label: "Dashboard Pengurus", href: "/login" },
            ].map((item) => (
              <Button
                key={item.href}
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => router.push(item.href)}
                className="h-auto px-0 py-1 text-xs text-emerald-100/85 hover:bg-transparent hover:text-white"
              >
                {item.label}
              </Button>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 px-4 py-4 text-center text-xs text-emerald-200/70">
        © 2026 {siteName} • Portal Resmi Kemakmuran Masjid Kota Tangerang
      </div>
    </footer>
  );
}
