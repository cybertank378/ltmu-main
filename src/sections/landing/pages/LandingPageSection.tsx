import type { CmsPageResponseDTO } from "@/modules/cms/domain/dto/CmsPageDTO";
import type { PublicationResponseDTO } from "@/modules/publications/domain/dto/PublicationDTO";
import { LanguageSwitcher } from "@/sections/landing/molecules/LanguageSwitcher";
import { DynamicLandingRenderer } from "@/sections/landing/organisms/DynamicLandingRenderer";

interface LandingPageSectionProps {
  readonly page: CmsPageResponseDTO;
  readonly publications: readonly PublicationResponseDTO[];
}

export function LandingPageSection({
  page,
  publications,
}: LandingPageSectionProps) {
  return (
    <div className="min-h-screen bg-[var(--color-surface)] text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-ltmnu-800">
              LTMNU Kota Tangerang
            </p>
            <p className="text-xs text-slate-500">{page.title}</p>
          </div>
          <LanguageSwitcher currentLocale={page.locale} />
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <DynamicLandingRenderer
          sections={page.sections}
          locale={page.locale}
          publications={publications}
        />
      </main>
    </div>
  );
}
