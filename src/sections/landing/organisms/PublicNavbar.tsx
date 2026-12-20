"use client";

import { Building2, ChevronDown, LogIn, Menu, X } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/shared-ui/components/Button";

interface PublicNavbarProps {
  readonly siteName: string;
}

const PROGRAM_SUBLINKS = [
  {
    label: "Program Prioritas & Agenda",
    href: "/program/kegiatan",
    desc: "Capaian program strategis & jadwal 13 kecamatan",
  },
  {
    label: "Crowdfunding Kemakmuran",
    href: "/program/crowdfunding",
    desc: "Penggalangan dana sarana ibadah & marbot",
  },
  {
    label: "Transparansi Keuangan",
    href: "/program/keuangan",
    desc: "Buku kas terbuka & bukti struk terverifikasi",
  },
] as const;

export function PublicNavbar({ siteName }: PublicNavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [programMenuOpen, setProgramMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isProgramActive = pathname.startsWith("/program");

  function navigateTo(href: string) {
    setProgramMenuOpen(false);
    setMobileOpen(false);
    router.push(href);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex min-h-18 max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Button
          type="button"
          variant="ghost"
          onClick={() => navigateTo("/")}
          className="h-auto gap-3 px-0 text-left hover:bg-transparent"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-900 text-amber-300">
            <Building2 size={20} aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-bold tracking-tight text-slate-950">
              {siteName}
            </span>
            <span className="block truncate text-xs font-normal text-slate-500">
              Lembaga Takmir Masjid Nahdlatul Ulama
            </span>
          </span>
        </Button>

        {/* Desktop Navigation */}
        <nav
          aria-label="Navigasi Utama"
          className="hidden items-center gap-1 lg:flex"
        >
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => navigateTo("/")}
            className={
              pathname === "/"
                ? "bg-emerald-50 font-semibold text-emerald-900"
                : "text-slate-700"
            }
          >
            Serambi
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => navigateTo("/profil")}
            className={
              pathname === "/profil"
                ? "bg-emerald-50 font-semibold text-emerald-900"
                : "text-slate-700"
            }
          >
            Profil Lembaga
          </Button>

          {/* Program Dropdown */}
          <div className="relative">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              rightIcon={ChevronDown}
              aria-expanded={programMenuOpen}
              onClick={() => setProgramMenuOpen((prev) => !prev)}
              className={
                isProgramActive
                  ? "bg-emerald-50 font-semibold text-emerald-900"
                  : "text-slate-700"
              }
            >
              Program
            </Button>

            {programMenuOpen ? (
              <div className="absolute left-0 mt-2 w-80 rounded-2xl border border-slate-200 bg-white p-2 shadow-lg">
                {PROGRAM_SUBLINKS.map((sub) => (
                  <Button
                    key={sub.href}
                    type="button"
                    variant="ghost"
                    fullWidth
                    onClick={() => navigateTo(sub.href)}
                    className={`h-auto flex-col items-start px-3.5 py-2.5 text-left ${
                      pathname === sub.href
                        ? "bg-emerald-50 text-emerald-900"
                        : "text-slate-800 hover:bg-slate-50"
                    }`}
                  >
                    <span className="text-sm font-semibold">{sub.label}</span>
                    <span className="text-xs font-normal text-slate-500">
                      {sub.desc}
                    </span>
                  </Button>
                ))}
              </div>
            ) : null}
          </div>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => navigateTo("/direktori")}
            className={
              pathname.startsWith("/direktori")
                ? "bg-emerald-50 font-semibold text-emerald-900"
                : "text-slate-700"
            }
          >
            Direktori
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => navigateTo("/publikasi")}
            className={
              pathname.startsWith("/publikasi")
                ? "bg-emerald-50 font-semibold text-emerald-900"
                : "text-slate-700"
            }
          >
            Publikasi
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => navigateTo("/kontak")}
            className={
              pathname === "/kontak"
                ? "bg-emerald-50 font-semibold text-emerald-900"
                : "text-slate-700"
            }
          >
            Kontak
          </Button>
        </nav>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            leftIcon={LogIn}
            onClick={() => navigateTo("/login")}
            className="hidden sm:inline-flex"
          >
            Masuk Pengurus
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </Button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
          <nav aria-label="Navigasi Mobile" className="flex flex-col gap-1">
            <Button
              type="button"
              variant="ghost"
              fullWidth
              onClick={() => navigateTo("/")}
              className="justify-start"
            >
              Serambi
            </Button>
            <Button
              type="button"
              variant="ghost"
              fullWidth
              onClick={() => navigateTo("/profil")}
              className="justify-start"
            >
              Profil Lembaga
            </Button>
            <div className="my-1 border-y border-slate-100 py-2">
              <p className="px-3 pb-1 text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                Program LTMNU
              </p>
              {PROGRAM_SUBLINKS.map((sub) => (
                <Button
                  key={sub.href}
                  type="button"
                  variant="ghost"
                  fullWidth
                  onClick={() => navigateTo(sub.href)}
                  className="justify-start text-sm"
                >
                  {sub.label}
                </Button>
              ))}
            </div>
            <Button
              type="button"
              variant="ghost"
              fullWidth
              onClick={() => navigateTo("/direktori")}
              className="justify-start"
            >
              Direktori Masjid
            </Button>
            <Button
              type="button"
              variant="ghost"
              fullWidth
              onClick={() => navigateTo("/publikasi")}
              className="justify-start"
            >
              Publikasi
            </Button>
            <Button
              type="button"
              variant="ghost"
              fullWidth
              onClick={() => navigateTo("/kontak")}
              className="justify-start"
            >
              Kontak
            </Button>
            <div className="pt-2">
              <Button
                type="button"
                fullWidth
                leftIcon={LogIn}
                onClick={() => navigateTo("/login")}
              >
                Masuk Pengurus
              </Button>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
