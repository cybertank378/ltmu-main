"use client";

import { Building2, LogIn } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/shared-ui/components/Button";

export function PublicPortalHeader() {
  const router = useRouter();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex min-h-18 max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-ltmnu-950 text-amber-300">
            <Building2 size={20} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold tracking-tight text-slate-900">
              LTMNU Kota Tangerang
            </p>
            <p className="truncate text-xs text-slate-500">
              Lembaga Takmir Masjid Nahdlatul Ulama
            </p>
          </div>
        </div>

        <nav
          aria-label="Navigasi Utama Portal"
          className="hidden items-center gap-1 lg:flex"
        >
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => router.push("/#layanan")}
          >
            Layanan
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => router.push("/#directory-heading")}
          >
            Direktori
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => router.push("/#publications-heading")}
          >
            Publikasi
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => router.push("/#kontak")}
          >
            Kontak
          </Button>
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="hidden sm:inline-flex"
            onClick={() => router.push("/id")}
          >
            ID / EN
          </Button>
          <Button
            type="button"
            size="md"
            leftIcon={LogIn}
            onClick={() => router.push("/login")}
          >
            Masuk SSO
          </Button>
        </div>
      </div>
    </header>
  );
}
