import { describe, expect, it, vi } from "vitest";
import { RestorePublicationUseCase } from "@/modules/publications/application/usecases/RestorePublicationUseCase";
import { SoftDeletePublicationUseCase } from "@/modules/publications/application/usecases/SoftDeletePublicationUseCase";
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

describe("SoftDeletePublicationUseCase & RestorePublicationUseCase", () => {
  it("should soft delete an active publication and restore it cleanly", async () => {
    // Arrange
    const repo = createMockRepository();
    const now = new Date("2026-12-14T10:00:00.000Z");
    const activeEntity = PublicationEntity.create("art-100", {
      title: "Jadwal Kajian Ramadhan",
      slug: "jadwal-kajian-ramadhan",
      excerpt: "Rangkaian kajian rutin se-Kota Tangerang.",
      content: "Detail lengkap jadwal kajian Ramadhan LTMNU.",
      category: "Kegiatan",
      coverImage: null,
      status: "PUBLISHED",
      authorUserId: "usr-1",
      publishedAt: now,
      deletedAt: null,
      createdAt: now,
      updatedAt: now,
    });
    const deletedEntity = PublicationEntity.create("art-100", {
      ...activeEntity.toObject(),
      deletedAt: now,
    });

    vi.mocked(repo.findById)
      .mockResolvedValueOnce(activeEntity)
      .mockResolvedValueOnce(deletedEntity);
    vi.mocked(repo.softDelete).mockResolvedValue(deletedEntity);
    vi.mocked(repo.restore).mockResolvedValue(activeEntity);

    const softDeleteUseCase = new SoftDeletePublicationUseCase(repo);
    const restoreUseCase = new RestorePublicationUseCase(repo);

    // Act
    const deleteResult = await softDeleteUseCase.execute({ id: "art-100" });
    const restoreResult = await restoreUseCase.execute({ id: "art-100" });

    // Assert
    expect(deleteResult.isSuccess).toBe(true);
    expect(deleteResult.getValue().deletedAt).not.toBeNull();
    expect(restoreResult.isSuccess).toBe(true);
    expect(restoreResult.getValue().deletedAt).toBeNull();
  });

  it("should return 409 CONFLICT when restoring an article that is not deleted", async () => {
    // Arrange
    const repo = createMockRepository();
    const now = new Date("2026-12-14T10:00:00.000Z");
    vi.mocked(repo.findById).mockResolvedValue(
      PublicationEntity.create("art-101", {
        title: "Artikel Aktif LTMNU",
        slug: "artikel-aktif-ltmnu",
        excerpt: "Ringkasan artikel masih aktif.",
        content: "Konten lengkap artikel yang masih aktif.",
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
    const restoreUseCase = new RestorePublicationUseCase(repo);

    // Act
    const result = await restoreUseCase.execute({ id: "art-101" });

    // Assert
    expect(result.isFailure).toBe(true);
    expect(result.getError().code).toBe("CONFLICT");
    expect(result.getError().statusCode).toBe(409);
  });
});
