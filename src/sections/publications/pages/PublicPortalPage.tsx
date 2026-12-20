import type { PortalHomeDataDTO } from "@/modules/publications/application/services/PublicPortalService";
import { ContactLeadSection } from "@/sections/landing/organisms/ContactLeadSection";
import { PortalFooter } from "@/sections/publications/organisms/PortalFooter";
import { PortalHeroSection } from "@/sections/publications/organisms/PortalHeroSection";
import { PortalServicesSection } from "@/sections/publications/organisms/PortalServicesSection";
import { PublicationGrid } from "@/sections/publications/organisms/PublicationGrid";
import { PublicDirectorySection } from "@/sections/publications/organisms/PublicDirectorySection";
import { PublicPortalHeader } from "@/sections/publications/organisms/PublicPortalHeader";

interface PublicPortalPageProps {
  readonly data: PortalHomeDataDTO;
}

export function PublicPortalPage({ data }: PublicPortalPageProps) {
  return (
    <div className="min-h-screen bg-[#f8f9f6] text-slate-900">
      <PublicPortalHeader />
      <PortalHeroSection summary={data.summary} />

      <main className="mx-auto max-w-7xl space-y-16 px-4 py-12 sm:px-6 lg:px-8">
        <PortalServicesSection />

        <PublicDirectorySection entries={data.featuredDirectory} />

        <section aria-labelledby="publications-heading" className="space-y-6">
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-widest text-ltmnu-800">
              Berita &amp; Publikasi
            </p>
            <h2
              id="publications-heading"
              className="font-serif text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl"
            >
              Kabar Terbaru LTMNU Kota Tangerang
            </h2>
          </div>
          <PublicationGrid publications={data.featuredPublications} />
        </section>

        <div id="kontak">
          <ContactLeadSection
            locale="id"
            content={{
              eyebrow: "Kontak & Kemitraan",
              heading: "Hubungi Sekretariat PC LTMNU Kota Tangerang",
              subtitle:
                "Sampaikan pertanyaan terkait pendaftaran masjid, akreditasi 28 indikator, layanan subdomain keuangan, atau program hibah sarana ibadah.",
            }}
          />
        </div>
      </main>

      <PortalFooter />
    </div>
  );
}
