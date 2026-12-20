import { GoogleAnalytics, GoogleTagManager } from "@next/third-parties/google";
import { type ReactNode, Suspense } from "react";
import { getCachedSiteSettings } from "@/libs/publicCachedQueries";
import { FloatingWhatsApp } from "@/sections/landing/atoms/FloatingWhatsApp";
import { PublicFooter } from "@/sections/landing/organisms/PublicFooter";
import { PublicNavbar } from "@/sections/landing/organisms/PublicNavbar";

interface PublicLayoutProps {
  readonly children: ReactNode;
}

export default async function PublicLayout({ children }: PublicLayoutProps) {
  const setting = await getCachedSiteSettings();
  const siteName = setting?.siteName ?? "LTMNU Kota Tangerang";

  return (
    <div className="flex min-h-screen flex-col bg-[#f8f9f6] text-slate-900">
      <Suspense
        fallback={
          <header className="sticky top-0 z-40 h-18 border-b border-slate-200/90 bg-white/95" />
        }
      >
        <PublicNavbar siteName={siteName} />
      </Suspense>
      <div className="flex-1">{children}</div>
      <PublicFooter setting={setting} />
      <FloatingWhatsApp
        phoneNumber={setting?.whatsappNumber ?? "6281200001234"}
        greeting={setting?.whatsappGreeting}
      />
      {setting?.ga4MeasurementId ? (
        <GoogleAnalytics gaId={setting.ga4MeasurementId} />
      ) : null}
      {setting?.gtmContainerId ? (
        <GoogleTagManager gtmId={setting.gtmContainerId} />
      ) : null}
    </div>
  );
}
