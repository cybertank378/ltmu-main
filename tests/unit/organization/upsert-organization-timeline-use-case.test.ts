import { describe, expect, it, vi } from "vitest";
import { UnauthorizedRoleError } from "@/core/errors/AuthError";
import type { RecordAuditLogUseCase } from "@/modules/audit/application/usecases/RecordAuditLogUseCase";
import { UpsertOrganizationTimelineUseCase } from "@/modules/organization/application/usecases/UpsertOrganizationTimelineUseCase";
import type { OrganizationTimelineRepository } from "@/modules/organization/domain/interfaces/OrganizationTimelineInterfaces";

describe("UpsertOrganizationTimelineUseCase", () => {
  it("should allow EDITOR to create a timeline item and record CREATE audit log", async () => {
    // Arrange
    const savedRecord = {
      id: "tl-1",
      yearLabel: "2010",
      title: "Perubahan Menjadi LTMNU",
      description:
        "Melalui Muktamar NU ke-32 di Makassar, nama lembaga ditetapkan menjadi LTMNU.",
      sortOrder: 3,
      isActive: true,
      updatedAt: new Date("2026-12-20T00:00:00.000Z"),
    };
    const mockRepo: OrganizationTimelineRepository = {
      listAll: vi.fn(),
      findById: vi.fn().mockResolvedValue(null),
      upsert: vi.fn().mockResolvedValue(savedRecord),
      deleteById: vi.fn(),
    };
    const mockAudit = {
      execute: vi.fn().mockResolvedValue(undefined),
    } as unknown as RecordAuditLogUseCase;

    const useCase = new UpsertOrganizationTimelineUseCase(mockRepo, mockAudit);

    // Act
    const result = await useCase.execute({
      data: {
        yearLabel: "2010",
        title: "Perubahan Menjadi LTMNU",
        description:
          "Melalui Muktamar NU ke-32 di Makassar, nama lembaga ditetapkan menjadi LTMNU.",
        sortOrder: 3,
        isActive: true,
      },
      actorId: "editor-1",
      actorRole: "ADMIN_LTMNU",
    });

    // Assert
    expect(result.id).toBe("tl-1");
    expect(mockRepo.upsert).toHaveBeenCalledTimes(1);
    expect(mockAudit.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        entityType: "OrganizationTimeline",
        entityId: "tl-1",
        action: "CREATE",
      }),
    );
  });

  it("should reject AUTHOR role with UnauthorizedRoleError", async () => {
    // Arrange
    const mockRepo: OrganizationTimelineRepository = {
      listAll: vi.fn(),
      findById: vi.fn(),
      upsert: vi.fn(),
      deleteById: vi.fn(),
    };
    const mockAudit = {
      execute: vi.fn(),
    } as unknown as RecordAuditLogUseCase;

    const useCase = new UpsertOrganizationTimelineUseCase(mockRepo, mockAudit);

    // Act & Assert
    await expect(
      useCase.execute({
        data: {
          yearLabel: "1926",
          title: "Masjid Sebagai Pusat Pergerakan",
          description: "Deskripsi sejarah awal Nahdlatul Ulama.",
          sortOrder: 0,
          isActive: true,
        },
        actorId: "guest-1",
        actorRole: "PUBLIC" as unknown as "ADMIN_LTMNU",
      }),
    ).rejects.toThrow(UnauthorizedRoleError);
    expect(mockRepo.upsert).not.toHaveBeenCalled();
  });
});
