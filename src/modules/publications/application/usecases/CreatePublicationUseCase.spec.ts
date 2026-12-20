import { describe, expect, it, vi } from "vitest";
import { CreatePublicationUseCase } from "@/modules/publications/application/usecases/CreatePublicationUseCase";
import { PublicationEntity } from "@/modules/publications/domain/entities/PublicationEntity";
import type { PublicationRepository } from "@/modules/publications/domain/interfaces/PublicationRepository";

function createMockRepository(): PublicationRepository {
  return {
    create: vi.fn(),
    findById: vi.fn(),
    findBySlug: vi.fn(),
    list: vi.fn(),
    softDelete: vi.fn(),
    restore: vi.fn(),
  };
}

describe("CreatePublicationUseCase", () => {
  it("should create a published article with auto-generated slug and sanitized content", async () => {
    // Arrange
    const repo = createMockRepository();
    const now = new Date("2026-12-14T09:00:00.000Z");
    vi.mocked(repo.findBySlug).mockResolvedValue(null);
    vi.mocked(repo.create).mockImplementation(async (data) =>
      PublicationEntity.create("art-001", {
        ...data,
        deletedAt: null,
        createdAt: now,
        updatedAt: now,
      }),
    );
    const useCase = new CreatePublicationUseCase(repo);

    // Act
    const result = await useCase.execute({
      title: "Rapat Kerja LTMNU Kota Tangerang 2026",
      excerpt: "Pembahasan program kemakmuran masjid 13 kecamatan.",
      content:
        "<p>Agenda resmi LTMNU.</p><script>alert('xss')</script><a href=\"javascript:void(0)\">Link</a>",
      category: "Berita",
      status: "PUBLISHED",
      authorUserId: "usr-admin-01",
    });

    // Assert
    expect(result.isSuccess).toBe(true);
    const dto = result.getValue();
    expect(dto.slug).toBe("rapat-kerja-ltmnu-kota-tangerang-2026");
    expect(dto.status).toBe("PUBLISHED");
    expect(dto.publishedAt).not.toBeNull();
    expect(dto.content).not.toContain("<script>");
    expect(dto.content).not.toContain("javascript:");
  });

  it("should return 409 CONFLICT when publication slug already exists", async () => {
    // Arrange
    const repo = createMockRepository();
    const now = new Date("2026-12-14T09:00:00.000Z");
    vi.mocked(repo.findBySlug).mockResolvedValue(
      PublicationEntity.create("art-existing", {
        title: "Rapat Kerja LTMNU",
        slug: "rapat-kerja-ltmnu",
        excerpt: "Ringkasan artikel lama.",
        content: "Konten lengkap artikel lama.",
        category: "Berita",
        coverImage: null,
        status: "DRAFT",
        authorUserId: "usr-1",
        publishedAt: null,
        deletedAt: null,
        createdAt: now,
        updatedAt: now,
      }),
    );
    const useCase = new CreatePublicationUseCase(repo);

    // Act
    const result = await useCase.execute({
      title: "Rapat Kerja LTMNU",
      excerpt: "Ringkasan artikel duplikat.",
      content: "Konten lengkap artikel duplikat.",
      category: "Berita",
      authorUserId: "usr-2",
    });

    // Assert
    expect(result.isFailure).toBe(true);
    expect(result.getError().code).toBe("CONFLICT");
    expect(result.getError().statusCode).toBe(409);
    expect(repo.create).not.toHaveBeenCalled();
  });

  it("should return 422 VALIDATION_ERROR when title is shorter than 5 characters", async () => {
    // Arrange
    const repo = createMockRepository();
    const useCase = new CreatePublicationUseCase(repo);

    // Act
    const result = await useCase.execute({
      title: "Info",
      excerpt: "Ringkasan singkat.",
      content: "Konten artikel minimal dua puluh karakter.",
      category: "Pengumuman",
      authorUserId: "usr-1",
    });

    // Assert
    expect(result.isFailure).toBe(true);
    expect(result.getError().code).toBe("VALIDATION_ERROR");
    expect(result.getError().statusCode).toBe(422);
  });
});
