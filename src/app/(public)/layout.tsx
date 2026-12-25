import { GoogleAnalytics, GoogleTagManager } from "@next/third-parties/google";
import { LogIn, Menu } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { type ReactNode, Suspense } from "react";
import { JsonLd } from "@/components/seo/JsonLd";
import { getCachedSiteSettings } from "@/libs/publicCachedQueries";
import { FloatingWhatsApp } from "@/sections/landing/atoms/FloatingWhatsApp";
import { PublicFooter } from "@/sections/landing/organisms/PublicFooter";
import { PublicNavbar } from "@/sections/landing/organisms/PublicNavbar";

interface PublicLayoutProps {
  readonly children: ReactNode;
}

function PublicNavbarFallback({ siteName }: { readonly siteName: string }) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex min-h-18 max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3 text-left">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-white p-0.5 shadow-2xs">
            <Image
              src="/web-app-manifest-192x192.png"
              alt="Logo LTMNU Kota Tangerang"
              width={36}
              height={36}
              unoptimized
              priority
              className="h-9 w-9 object-contain"
            />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-bold tracking-tight text-slate-950">
              {siteName}
            </span>
            <span className="block truncate text-xs font-normal text-slate-500">
              Lembaga Takmir Masjid Nahdlatul Ulama
            </span>
          </span>
        </Link>

        <nav
          aria-label="Navigasi Utama"
          className="hidden items-center gap-1 lg:flex"
        >
          <Link
            href="/"
            className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-900"
          >
            Serambi
          </Link>
          <Link
            href="/profil"
            className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-900"
          >
            Profil Lembaga
          </Link>
          <Link
            href="/program/kegiatan"
            className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-900"
          >
            Program
          </Link>
          <Link
            href="/direktori"
            className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-900"
          >
            Direktori
          </Link>
          <Link
            href="/publikasi"
            className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-900"
          >
            Publikasi
          </Link>
          <Link
            href="/kontak"
            className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-900"
          >
            Kontak
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/login"
            className="hidden items-center gap-2 rounded-lg bg-ltmnu-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-ltmnu-900 sm:inline-flex"
          >
            <LogIn size={14} aria-hidden="true" />
            <span>Masuk Pengurus</span>
          </Link>
          <span
            aria-hidden="true"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 lg:hidden"
          >
            <Menu size={18} />
          </span>
        </div>
      </div>
    </header>
  );
}

export default async function PublicLayout({ children }: PublicLayoutProps) {
  const setting = await getCachedSiteSettings();
  const siteName = setting?.siteName ?? "LTMNU Kota Tangerang";
  const hasRootGa = Boolean(process.env.NEXT_PUBLIC_GA_ID?.trim());

  const organizationSchema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteName,
    url: "https://www.ltmnukotatangerang.com",
    logo: "https://www.ltmnukotatangerang.com/web-app-manifest-512x512.png",
    description:
      "Lembaga Takmir Masjid Nahdlatul Ulama (LTMNU) Kota Tangerang — Direktori Masjid, Program Kemakmuran, Crowdfunding, Transparansi Kas, dan Publikasi.",
    ...(setting?.email ? { email: setting.email } : {}),
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#f8f9f6] text-slate-900">
      <JsonLd data={organizationSchema} />
      <Suspense fallback={<PublicNavbarFallback siteName={siteName} />}>
        <PublicNavbar siteName={siteName} />
      </Suspense>
      <div className="flex-1">{children}</div>
      <PublicFooter setting={setting} />
      <FloatingWhatsApp
        phoneNumber={setting?.whatsappNumber ?? "6281200001234"}
        greeting={setting?.whatsappGreeting}
      />
      {!hasRootGa &&
      process.env.NODE_ENV === "production" &&
      setting?.ga4MeasurementId ? (
        <GoogleAnalytics gaId={setting.ga4MeasurementId} />
      ) : null}
      {process.env.NODE_ENV === "production" && setting?.gtmContainerId ? (
        <GoogleTagManager gtmId={setting.gtmContainerId} />
      ) : null}
    </div>
  );
}
