import { describe, expect, it } from "vitest";
import { CmsPageEntity } from "@/modules/cms/domain/entities/CmsPageEntity";
import { normalizeCmsLocale } from "@/modules/cms/domain/value-objects/CmsLocale";

describe("CmsPageEntity", () => {
  it("should sort sections by sortOrder and filter only visible sections", () => {
    // Arrange
    const now = new Date("2026-12-14T10:00:00.000Z");

    // Act
    const page = CmsPageEntity.create("page-home-id", {
      slug: "home",
      locale: normalizeCmsLocale("id"),
      title: "Beranda LTMNU Kota Tangerang",
      seoTitle: "Portal LTMNU Kota Tangerang",
      seoDescription: "Profil resmi LTMNU Kota Tangerang",
      ogImageUrl: null,
      status: "PUBLISHED",
      publishedAt: now,
      version: 1,
      authorUserId: "usr-sa",
      sections: [
        {
          id: "sec-2",
          sectionType: "ABOUT",
          sortOrder: 2,
          contentJson: { heading: "Tentang Kami" },
          isVisible: true,
        },
        {
          id: "sec-hidden",
          sectionType: "FAQ",
          sortOrder: 3,
          contentJson: {},
          isVisible: false,
        },
        {
          id: "sec-1",
          sectionType: "HERO",
          sortOrder: 1,
          contentJson: { heading: "Selamat Datang" },
          isVisible: true,
        },
      ],
      deletedAt: null,
      createdAt: now,
      updatedAt: now,
    });

    // Assert
    expect(page.locale).toBe("id");
    expect(page.visibleSections.map((s) => s.sectionType)).toEqual([
      "HERO",
      "ABOUT",
    ]);
  });

  it("should throw error when page slug contains invalid characters", () => {
    // Arrange
    const now = new Date("2026-12-14T10:00:00.000Z");

    // Act & Assert
    expect(() =>
      CmsPageEntity.create("page-bad", {
        slug: "../admin/evil",
        locale: "en",
        title: "Invalid Page",
        seoTitle: null,
        seoDescription: null,
        ogImageUrl: null,
        status: "DRAFT",
        publishedAt: null,
        version: 1,
        authorUserId: "usr-1",
        sections: [],
        deletedAt: null,
        createdAt: now,
        updatedAt: now,
      }),
    ).toThrow();
  });
});
