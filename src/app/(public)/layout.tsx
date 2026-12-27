import { GoogleAnalytics, GoogleTagManager } from "@next/third-parties/google";
import { LogIn, Menu } from "lucide-react";
import { headers } from "next/headers";
import Image from "next/image";
import Link from "next/link";
import { type ReactNode, Suspense } from "react";
import { JsonLd } from "@/components/seo/JsonLd";
import { resolveAnalyticsConfig } from "@/core/seo/analytics";
import { SITE_NAME, SITE_URL } from "@/core/seo/metadata";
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

interface PublicAnalyticsScriptsProps {
  readonly ga4MeasurementId?: string | null;
  readonly gtmContainerId?: string | null;
}

async function PublicAnalyticsScripts({
  ga4MeasurementId,
  gtmContainerId,
}: PublicAnalyticsScriptsProps) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  return (
    <>
      {ga4MeasurementId ? (
        <GoogleAnalytics gaId={ga4MeasurementId} nonce={nonce} />
      ) : null}
      {gtmContainerId ? (
        <GoogleTagManager gtmId={gtmContainerId} nonce={nonce} />
      ) : null}
    </>
  );
}

export default async function PublicLayout({ children }: PublicLayoutProps) {
  const setting = await getCachedSiteSettings();
  const siteName = setting?.siteName ?? SITE_NAME;
  const analytics = resolveAnalyticsConfig(setting);

  const organizationSchema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteName,
    url: SITE_URL,
    logo: `${SITE_URL}/web-app-manifest-512x512.png`,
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
      {setting?.whatsappNumber ? (
        <FloatingWhatsApp
          phoneNumber={setting.whatsappNumber}
          greeting={setting.whatsappGreeting}
        />
      ) : null}
      {analytics.shouldLoad &&
      (analytics.ga4MeasurementId || analytics.gtmContainerId) ? (
        <Suspense fallback={null}>
          <PublicAnalyticsScripts
            ga4MeasurementId={analytics.ga4MeasurementId}
            gtmContainerId={analytics.gtmContainerId}
          />
        </Suspense>
      ) : null}
    </div>
  );
}
