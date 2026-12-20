"use client";

import { ArrowLeft, ShieldCheck } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AdminLoginForm } from "@/sections/auth/organisms/AdminLoginForm";
import { Button } from "@/shared-ui/components/Button";

export function AdminLoginSection() {
  const router = useRouter();

  return (
    <main className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-emerald-950 px-4 py-10 text-slate-900">
      {/* Full-bleed background image */}
      <Image
        src="/images/hero-crowdfunding-digital.jpg"
        alt=""
        aria-hidden="true"
        fill
        unoptimized
        priority
        sizes="100vw"
        className="pointer-events-none object-cover object-center"
      />

      {/* Balanced emerald gradient overlay for contrast & readability */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-emerald-950/80 via-ltmnu-950/65 to-emerald-950/85 backdrop-blur-[2px]"
      />

      {/* Top back-to-home button */}
      <div className="relative z-10 mb-6 flex w-full max-w-md items-center justify-between">
        <Button
          type="button"
          size="sm"
          variant="outline"
          leftIcon={ArrowLeft}
          onClick={() => router.push("/")}
          className="rounded-full border-white/25 bg-white/10 text-xs font-semibold text-white backdrop-blur-md hover:bg-white/20"
        >
          Kembali ke Beranda
        </Button>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/35 bg-amber-400/15 px-3 py-1 text-[11px] font-semibold text-amber-200 backdrop-blur-md">
          Portal SSO
        </span>
      </div>

      {/* Centered glassmorphism login card */}
      <section className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl border border-white/60 bg-white/92 p-6 shadow-2xl shadow-black/35 backdrop-blur-xl sm:p-8">
        <div className="flex flex-col items-center text-center">
          {/* Official LTM-NU PCNU Kota Tangerang Logo */}
          <Image
            src="/images/logo-portal.png"
            alt="Logo Resmi LTM-NU PCNU Kota Tangerang"
            width={50}
            height={50}
            unoptimized
            priority
            className="h-full w-full object-contain"
          />

          <h1 className="mt-4 break-words font-serif text-2xl font-bold tracking-tight text-slate-950">
            LTMNU Kota Tangerang
          </h1>
          <p className="mt-1.5 break-words text-sm leading-relaxed text-slate-600">
            Masuk dengan akun pengurus resmi Takmir Digital (SSO) untuk
            mengelola konten, program, dan transparansi keuangan.
          </p>
        </div>

        <div className="mt-6">
          <AdminLoginForm />
        </div>
      </section>

      {/* Footer security badge */}
      <div className="relative z-10 mt-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-medium text-emerald-50 backdrop-blur-md">
        <ShieldCheck
          size={14}
          className="shrink-0 text-amber-300"
          aria-hidden="true"
        />
        <span>Terintegrasi SSO Takmir Digital &amp; JWT HttpOnly Cookie</span>
      </div>
    </main>
  );
}
