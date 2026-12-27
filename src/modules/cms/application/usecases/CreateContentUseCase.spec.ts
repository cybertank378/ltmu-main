import { describe, expect, it, vi } from "vitest";
import { CreateContentUseCase } from "@/modules/cms/application/usecases/CreateContentUseCase";
import { ContentEntity } from "@/modules/cms/domain/entities/ContentEntity";
import type { IContentRepository } from "@/modules/cms/domain/interfaces/ContentInterfaces";
import { ContentCode } from "@/modules/cms/domain/value-objects/ContentCode";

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
      body: "Isi lengkap halaman profil lembaga LTMNU Kota Tangerang.",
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
        body: "Isi lengkap halaman profil lembaga LTMNU Kota Tangerang.",
        status: "PUBLISHED",
      },
      { userId: "editor-1", role: "ADMIN_LTMNU" },
    );

    // Assert
    expect(result.isSuccess).toBe(true);
    expect(result.getValue().code).toBe("profil-lembaga");
    expect(result.getValue().body).toBe(
      "Isi lengkap halaman profil lembaga LTMNU Kota Tangerang.",
    );
    expect(repo.create).toHaveBeenCalledWith(
      expect.objectContaining({
        code: "profil-lembaga",
        body: "Isi lengkap halaman profil lembaga LTMNU Kota Tangerang.",
      }),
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
