import { describe, expect, it, vi } from "vitest";
import { UpsertCmsPageUseCase } from "@/modules/cms/application/usecases/UpsertCmsPageUseCase";
import type { CmsPageRepositoryPort } from "@/modules/cms/domain/interfaces/CmsPageRepository";
import type { AuditLoggerPort } from "@/security/auditLogger";

describe("UpsertCmsPageUseCase", () => {
  it("should allow EDITOR to publish bilingual landing page and record AuditLog", async () => {
    // Arrange
    const repo: CmsPageRepositoryPort = {
      findBySlugAndLocale: vi.fn().mockResolvedValue(null),
      upsertPageWithRevision: vi.fn().mockResolvedValue({
        id: "pg-home-en",
        slug: "home",
        locale: "en",
        title: "Home EN",
        seoTitle: "Home EN",
        seoDescription: null,
        ogImageUrl: null,
        status: "PUBLISHED",
        publishedAt: "2026-12-14T11:00:00.000Z",
        version: 1,
        sections: [],
        updatedAt: "2026-12-14T11:00:00.000Z",
      }),
    };
    const auditLogger: AuditLoggerPort = {
      record: vi.fn().mockResolvedValue(undefined),
    };
    const useCase = new UpsertCmsPageUseCase(repo, auditLogger);

    // Act
    const result = await useCase.execute({
      actor: { userId: "usr-ed", cmsRole: "EDITOR" },
      payload: {
        slug: "home",
        locale: "en",
        title: "Home EN",
        status: "PUBLISHED",
        sections: [
          {
            sectionType: "HERO",
            sortOrder: 1,
            contentJson: { heading: "Welcome" },
          },
        ],
      },
    });

    // Assert
    expect(result.isSuccess).toBe(true);
    expect(result.getValue().status).toBe("PUBLISHED");
    expect(auditLogger.record).toHaveBeenCalledOnce();
  });

  it("should deny AUTHOR from publishing a page directly with 403 FORBIDDEN", async () => {
    // Arrange
    const repo: CmsPageRepositoryPort = {
      findBySlugAndLocale: vi.fn(),
      upsertPageWithRevision: vi.fn(),
    };
    const auditLogger: AuditLoggerPort = {
      record: vi.fn().mockResolvedValue(undefined),
    };
    const useCase = new UpsertCmsPageUseCase(repo, auditLogger);

    // Act
    const result = await useCase.execute({
      actor: { userId: "usr-au", cmsRole: "AUTHOR" },
      payload: {
        slug: "home",
        locale: "id",
        title: "Beranda",
        status: "PUBLISHED",
        sections: [],
      },
    });

    // Assert
    expect(result.isFailure).toBe(true);
    expect(result.getError().code).toBe("FORBIDDEN");
    expect(result.getError().statusCode).toBe(403);
    expect(repo.upsertPageWithRevision).not.toHaveBeenCalled();
  });
});
