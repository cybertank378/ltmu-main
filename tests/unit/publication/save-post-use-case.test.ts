import { describe, expect, it, vi } from "vitest";
import { UnauthorizedRoleError } from "../../../src/core/errors/AuthError";
import { RecordAuditLogUseCase } from "../../../src/modules/audit/application/usecases/RecordAuditLogUseCase";
import type { AuditLogRepository } from "../../../src/modules/audit/domain/interfaces/AuditLogInterfaces";
import { SavePostUseCase } from "../../../src/modules/editorial/application/usecases/SavePostUseCase";
import type {
  PostRecord,
  PublicationRepository,
} from "../../../src/modules/editorial/domain/interfaces/EditorialInterfaces";

function createMocks() {
  const repo: PublicationRepository = {
    listPosts: vi.fn(),
    findPostById: vi.fn().mockResolvedValue(null),
    findPostBySlug: vi.fn().mockResolvedValue(null),
    listPublishedPostSlugs: vi.fn(),
    upsertPost: vi.fn(),
    deletePostById: vi.fn(),
    listGalleryItems: vi.fn(),
    findGalleryItemById: vi.fn(),
    upsertGalleryItem: vi.fn(),
    deleteGalleryItemById: vi.fn(),
  };

  const auditRepo: AuditLogRepository = {
    create: vi.fn(),
    findById: vi.fn(),
    listRecent: vi.fn(),
    restoreSnapshot: vi.fn(),
  };

  return { repo, auditRepo };
}

const sampleContent = {
  type: "doc",
  content: [
    {
      type: "paragraph",
      content: [{ type: "text", text: "Isi khutbah Jumat moderat Aswaja." }],
    },
  ],
};

describe("SavePostUseCase", () => {
  it("should reject non-official role from saving or publishing posts", async () => {
    // Arrange
    const { repo, auditRepo } = createMocks();
    const useCase = new SavePostUseCase(
      repo,
      new RecordAuditLogUseCase(auditRepo),
    );

    // Act & Assert
    await expect(
      useCase.execute({
        type: "KHUTBAH",
        title: "Khutbah Jumat Menjaga Ukhuwah",
        excerpt: "Ringkasan khutbah Jumat tentang ukhuwah islamiyah.",
        contentJson: sampleContent,
        status: "PUBLISHED",
        actorId: "guest-1",
        actorRole: "PUBLIC" as unknown as "ADMIN_LTMNU",
      }),
    ).rejects.toThrow(UnauthorizedRoleError);
    expect(repo.upsertPost).not.toHaveBeenCalled();
  });

  it("should allow ADMIN_LTMNU to publish post and record CREATE audit log", async () => {
    // Arrange
    const { repo, auditRepo } = createMocks();
    const savedPost: PostRecord = {
      id: "post-1",
      type: "NEWS",
      title: "Raker PC LTMNU Kota Tangerang 2026",
      slug: "raker-pc-ltmnu-kota-tangerang-2026",
      excerpt: "Rapat kerja penguatan digitalisasi masjid di 13 kecamatan.",
      contentJson: sampleContent,
      coverImageUrl: null,
      coverImageAlt: null,
      status: "PUBLISHED",
      publishedAt: new Date("2026-06-01T00:00:00.000Z"),
      authorId: "editor-1",
      metaTitle: null,
      metaDescription: null,
      ogImageUrl: null,
      canonicalUrl: null,
      createdAt: new Date("2026-06-01T00:00:00.000Z"),
      updatedAt: new Date("2026-06-01T00:00:00.000Z"),
    };
    vi.mocked(repo.upsertPost).mockResolvedValue(savedPost);
    const useCase = new SavePostUseCase(
      repo,
      new RecordAuditLogUseCase(auditRepo),
    );

    // Act
    const result = await useCase.execute({
      type: "NEWS",
      title: "Raker PC LTMNU Kota Tangerang 2026",
      excerpt: "Rapat kerja penguatan digitalisasi masjid di 13 kecamatan.",
      contentJson: sampleContent,
      status: "PUBLISHED",
      actorId: "editor-1",
      actorRole: "ADMIN_LTMNU",
    });

    // Assert
    expect(result.status).toBe("PUBLISHED");
    expect(auditRepo.create).toHaveBeenCalledWith(
      expect.objectContaining({
        actorId: "editor-1",
        actorRole: "ADMIN_LTMNU",
        entityType: "Post",
        entityId: "post-1",
        action: "CREATE",
      }),
    );
  });
});
