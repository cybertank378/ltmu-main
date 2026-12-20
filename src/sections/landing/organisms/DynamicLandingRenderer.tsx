import type { CmsSectionDTO } from "@/modules/cms/domain/dto/CmsPageDTO";
import type { CmsLocaleCode } from "@/modules/cms/domain/value-objects/CmsLocale";
import type { PublicationResponseDTO } from "@/modules/publications/domain/dto/PublicationDTO";
import { AboutSection } from "@/sections/landing/organisms/AboutSection";
import { ContactLeadSection } from "@/sections/landing/organisms/ContactLeadSection";
import { FaqSection } from "@/sections/landing/organisms/FaqSection";
import { HeroSection } from "@/sections/landing/organisms/HeroSection";
import { LatestNewsSection } from "@/sections/landing/organisms/LatestNewsSection";
import { PortfolioSection } from "@/sections/landing/organisms/PortfolioSection";
import { ServicesSection } from "@/sections/landing/organisms/ServicesSection";
import { TestimonialsSection } from "@/sections/landing/organisms/TestimonialsSection";

interface DynamicLandingRendererProps {
  readonly sections: readonly CmsSectionDTO[];
  readonly locale: CmsLocaleCode;
  readonly publications: readonly PublicationResponseDTO[];
}

export function DynamicLandingRenderer({
  sections,
  locale,
  publications,
}: DynamicLandingRendererProps) {
  const visible = sections.filter((section) => section.isVisible);

  return (
    <div className="space-y-12">
      {visible.map((section) => {
        switch (section.sectionType) {
          case "HERO":
            return (
              <HeroSection key={section.id} content={section.contentJson} />
            );
          case "ABOUT":
            return (
              <AboutSection key={section.id} content={section.contentJson} />
            );
          case "SERVICES":
            return (
              <ServicesSection key={section.id} content={section.contentJson} />
            );
          case "PORTFOLIO":
            return (
              <PortfolioSection
                key={section.id}
                content={section.contentJson}
              />
            );
          case "TESTIMONIALS":
            return (
              <TestimonialsSection
                key={section.id}
                content={section.contentJson}
              />
            );
          case "FAQ":
            return (
              <FaqSection key={section.id} content={section.contentJson} />
            );
          case "LATEST_NEWS":
            return (
              <LatestNewsSection
                key={section.id}
                content={section.contentJson}
                publications={publications}
              />
            );
          case "CONTACT_LEAD":
            return (
              <ContactLeadSection
                key={section.id}
                content={section.contentJson}
                locale={locale}
              />
            );
          default:
            return null;
        }
      })}
    </div>
  );
}
