import { cacheTag } from "next/cache";
import { getCachedPublishedPosts } from "@/libs/publicCachedQueries";
import { GetCmsLandingPageUseCase } from "@/modules/cms/application/usecases/GetCmsLandingPageUseCase";
import { CMS_LOCALES } from "@/modules/cms/domain/value-objects/CmsLocale";
import { PrismaCmsPageRepository } from "@/modules/cms/infrastructure/repo/PrismaCmsPageRepository";
import { getCachedPortalHomeData } from "@/modules/directory/application/services/PublicPortalService";
import { LandingPageSection } from "@/sections/landing/pages/LandingPageSection";

export function generateStaticParams() {
  return CMS_LOCALES.map((locale) => ({ locale }));
}

async function getCachedLandingPage(locale: string) {
  "use cache";
  cacheTag("cms-pages", `cms-page-home-${locale}`);

  const repo = new PrismaCmsPageRepository();
  const useCase = new GetCmsLandingPageUseCase(repo);
  const result = await useCase.execute({ slug: "home", locale });
  return result.getValue();
}

interface LocalePageProps {
  readonly params: Promise<{ locale: string }>;
}

export default async function LocalizedLandingPage({
  params,
}: LocalePageProps) {
  const { locale } = await params;
  const [page, portalData, posts] = await Promise.all([
    getCachedLandingPage(locale),
    getCachedPortalHomeData(),
    getCachedPublishedPosts(),
  ]);

  return (
    <LandingPageSection
      page={page}
      publications={portalData.featuredPublications}
      latestPosts={posts}
    />
  );
}
