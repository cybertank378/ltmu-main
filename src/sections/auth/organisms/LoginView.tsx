"use client";

import {
  ArrowLeft,
  ArrowUpRight,
  Building2,
  KeyRound,
  Lock,
  MapPin,
} from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuthApi } from "@/modules/auth/presentation/hooks/useAuthApi";
import { AuthHeader } from "@/sections/auth/atoms/AuthHeader";
import { LoginFormView } from "@/sections/auth/molecules/LoginFormView";
import { Button } from "@/shared-ui/components/Button";

export function LoginView() {
  const router = useRouter();
  const { isLoading, login } = useAuthApi();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleLogin(identifier: string, password: string) {
    setErrorMessage(null);
    const result = await login(identifier, password);
    if (!result.ok) {
      setErrorMessage(result.errorMessage ?? "Login gagal.");
      return;
    }
    router.replace("/dashboard");
    router.refresh();
  }

  return (
    <div className="grid min-h-screen w-full grid-cols-1 overflow-x-clip bg-gradient-to-br from-emerald-50/70 via-white to-amber-50/40 lg:grid-cols-12">
      {/* Left Brand Showcase (Desktop) */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-emerald-950 via-ltmnu-900 to-emerald-900 p-10 text-white lg:col-span-6 lg:flex xl:p-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-emerald-400/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -bottom-24 h-96 w-96 rounded-full bg-amber-400/15 blur-3xl"
        />

        <div className="relative flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-amber-300/30 bg-white/10 text-amber-300 backdrop-blur-md">
            <Building2 size={22} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="truncate font-serif text-base font-bold text-white">
              PC LTMNU Kota Tangerang
            </p>
            <p className="truncate text-xs text-emerald-200/90">
              Portal CMS &amp; Ekosistem Takmir Digital
            </p>
          </div>
        </div>

        <div className="relative mx-auto my-8 w-full max-w-md space-y-6">
          <div className="rounded-3xl border border-white/20 bg-white/10 p-3 shadow-2xl shadow-black/30 backdrop-blur-md">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-white/15 bg-emerald-950/40">
              <Image
                src="/images/hero-masjid-illustration.jpg"
                alt="Ilustrasi Portal Resmi PC LTMNU Kota Tangerang"
                fill
                unoptimized
                priority
                sizes="(max-width: 1280px) 40vw, 440px"
                className="object-cover object-center"
              />
            </div>
            <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl border border-white/15 bg-white/10 px-4 py-2.5 backdrop-blur-md">
              <div className="min-w-0">
                <p className="truncate text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                  Idarah • Imarah • Riayah
                </p>
                <p className="truncate text-xs text-emerald-50/90">
                  Sinergi Kemakmuran Masjid Kota Tangerang
                </p>
              </div>
              <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.8)]" />
            </div>
          </div>

          <div className="space-y-2 text-center">
            <h2 className="font-serif text-2xl font-bold leading-snug text-white">
              Satu Akses Terpadu untuk Pengurus &amp; Takmir
            </h2>
            <p className="text-sm leading-relaxed text-emerald-100/85">
              Kelola konten portal, program strategis, transparansi kas, dan
              ekosistem pendataan masjid dalam satu gerbang autentikasi aman.
            </p>
          </div>
        </div>

        <div className="relative flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-5 text-xs text-emerald-100/85">
          <span className="inline-flex items-center gap-1.5">
            <KeyRound size={14} className="text-amber-300" aria-hidden="true" />
            SSO Takmir Digital
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Lock size={14} className="text-amber-300" aria-hidden="true" />
            Sesi HttpOnly Aman
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin size={14} className="text-amber-300" aria-hidden="true" />
            13 Kecamatan • 104 Kelurahan
          </span>
        </div>
      </aside>

      {/* Right Login Form Area */}
      <main className="relative flex flex-col justify-between overflow-hidden px-4 py-8 sm:px-8 lg:col-span-6 lg:px-12 lg:py-10">
        {/* Background illustration with subtle opacity */}
        <Image
          src="/images/hero-crowdfunding-digital.jpg"
          alt=""
          aria-hidden="true"
          fill
          unoptimized
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="pointer-events-none object-cover object-center opacity-[0.18]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-emerald-50/85 via-white/80 to-amber-50/75"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 right-0 h-64 w-64 rounded-full bg-emerald-200/30 blur-3xl lg:hidden"
        />

        <div className="relative flex items-center justify-between gap-4">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            leftIcon={ArrowLeft}
            onClick={() => router.push("/")}
            className="text-slate-700 hover:bg-emerald-50 hover:text-ltmnu-900"
          >
            Kembali ke Beranda
          </Button>
          <div className="flex items-center gap-2 lg:hidden">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-900 text-amber-300">
              <Building2 size={16} aria-hidden="true" />
            </span>
            <span className="text-xs font-bold text-slate-900">LTMNU</span>
          </div>
        </div>

        <div className="relative mx-auto my-10 w-full max-w-md space-y-6">
          <div className="rounded-3xl border border-white/80 bg-white/88 p-6 shadow-xl shadow-emerald-950/10 backdrop-blur-md sm:p-9">
            <div className="space-y-6">
              <AuthHeader
                eyebrow="SSO LTMNU Kota Tangerang"
                title="Masuk ke Portal Admin"
                subtitle="Gunakan akun Takmir Digital Anda untuk mengakses dashboard CMS dan pengelolaan program."
              />

              <LoginFormView
                isSubmitting={isLoading}
                errorMessage={errorMessage}
                onSubmit={handleLogin}
              />

              <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4 text-xs leading-relaxed text-slate-600">
                <p>
                  Pendaftaran akun baru dan pengaturan ulang kata sandi dikelola
                  terpusat di platform{" "}
                  <a
                    href="https://takmirdigital.ltmnukotatangerang.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-0.5 font-semibold text-ltmnu-800 underline decoration-ltmnu-800/40 underline-offset-2 hover:text-ltmnu-950"
                  >
                    <span>Takmir Digital</span>
                    <ArrowUpRight size={12} aria-hidden="true" />
                  </a>
                  .
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="relative text-center text-xs text-slate-500">
          &copy; {new Date().getFullYear()} PC LTMNU Kota Tangerang. Seluruh hak
          cipta dilindungi.
        </p>
      </main>
    </div>
  );
}
