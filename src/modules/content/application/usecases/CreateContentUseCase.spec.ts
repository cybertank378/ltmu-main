import { describe, expect, it, vi } from "vitest";
import { CreateContentUseCase } from "@/modules/content/application/usecases/CreateContentUseCase";
import { ContentEntity } from "@/modules/content/domain/entities/ContentEntity";
import type { IContentRepository } from "@/modules/content/domain/interfaces/ContentInterfaces";
import { ContentCode } from "@/modules/content/domain/value-objects/ContentCode";

function createMockRepo(): IContentRepository {
  return {
    paginate: vi.fn(),
    findById: vi.fn(),
    findByCodeAndLocale: vi.fn().mockResolvedValue(null),
    create: vi.fn(),
    update: vi.fn(),
    softDelete: vi.fn(),
    restore: vi.fn(),
  };
}

describe("CreateContentUseCase", () => {
  it("should create published content for EDITOR with normalized ContentCode", async () => {
    // Arrange
    const repo = createMockRepo();
    const createdEntity = new ContentEntity("content-1", {
      code: ContentCode.create("profil-lembaga"),
      locale: "id",
      title: "Profil Lembaga LTMNU",
      seoTitle: "Profil LTMNU",
      seoDescription: "Profil resmi LTMNU Kota Tangerang",
      ogImageUrl: null,
      status: "PUBLISHED",
      version: 1,
      authorUserId: "editor-1",
      publishedAt: new Date("2026-06-01T00:00:00.000Z"),
      deletedAt: null,
      createdAt: new Date("2026-06-01T00:00:00.000Z"),
      updatedAt: new Date("2026-06-01T00:00:00.000Z"),
      sections: [],
    });
    vi.mocked(repo.create).mockResolvedValue(createdEntity);
    const useCase = new CreateContentUseCase(repo);

    // Act
    const result = await useCase.execute(
      {
        code: "Profil Lembaga",
        locale: "id",
        title: "Profil Lembaga LTMNU",
        status: "PUBLISHED",
      },
      { userId: "editor-1", role: "ADMIN_LTMNU" },
    );

    // Assert
    expect(result.isSuccess).toBe(true);
    expect(result.getValue().code).toBe("profil-lembaga");
    expect(repo.create).toHaveBeenCalledWith(
      expect.objectContaining({ code: "profil-lembaga" }),
      "editor-1",
    );
  });

  it("should reject unauthorized non-official role attempting to publish", async () => {
    // Arrange
    const repo = createMockRepo();
    const useCase = new CreateContentUseCase(repo);

    // Act
    const result = await useCase.execute(
      {
        code: "berita-baru",
        locale: "id",
        title: "Berita Baru",
        status: "PUBLISHED",
      },
      { userId: "guest-1", role: "PUBLIC" },
    );

    // Assert
    expect(result.isFailure).toBe(true);
    expect(result.getError().statusCode).toBe(403);
    expect(repo.create).not.toHaveBeenCalled();
  });
});
