import { describe, expect, it, vi } from "vitest";
import { GetCmsLandingPageUseCase } from "@/modules/cms/application/usecases/GetCmsLandingPageUseCase";
import type { CmsPageRepositoryPort } from "@/modules/cms/domain/interfaces/CmsPageRepository";

describe("GetCmsLandingPageUseCase", () => {
  it("should return localized English fallback landing page with all 8 section blocks when DB is empty", async () => {
    // Arrange
    const repo: CmsPageRepositoryPort = {
      findBySlugAndLocale: vi.fn().mockResolvedValue(null),
      upsertPageWithRevision: vi.fn(),
    };
    const useCase = new GetCmsLandingPageUseCase(repo);

    // Act
    const result = await useCase.execute({ slug: "home", locale: "en" });

    // Assert
    expect(result.isSuccess).toBe(true);
    const page = result.getValue();
    expect(page.locale).toBe("en");
    expect(page.sections).toHaveLength(8);
    expect(page.sections.map((s) => s.sectionType)).toEqual([
      "HERO",
      "ABOUT",
      "SERVICES",
      "PORTFOLIO",
      "TESTIMONIALS",
      "FAQ",
      "LATEST_NEWS",
      "CONTACT_LEAD",
    ]);
  });
});
