"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/shared-ui/components/Button";
import { Card } from "@/shared-ui/components/Card";

export function TenantUnavailableSection() {
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--color-surface)] px-4 py-12">
      <div className="w-full max-w-lg">
        <Card className="space-y-4 p-8 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-ltmnu-800">
            LTMNU Kota Tangerang
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Subdomain Masjid Tidak Aktif atau Belum Terdaftar
          </h1>
          <p className="text-sm leading-relaxed text-slate-600">
            Halaman subdomain masjid yang Anda akses belum terdaftar atau masa
            aktif langganan Premium telah berakhir. Pengurus masjid dapat
            mengaktifkan atau memperpanjang layanan melalui portal Takmir
            Digital.
          </p>
          <div className="flex flex-col justify-center gap-3 pt-2 sm:flex-row">
            <Button
              type="button"
              size="lg"
              onClick={() => router.push("/")}
              className="bg-ltmnu-800 text-white hover:bg-ltmnu-900"
            >
              Kembali ke Portal LTMNU
            </Button>
            <a
              href="https://takmirdigital.ltmnukotatangerang.com"
              className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-300 px-5 text-sm font-medium text-slate-800 hover:bg-slate-50"
            >
              Buka Takmir Digital
            </a>
          </div>
        </Card>
      </div>
    </div>
  );
}
