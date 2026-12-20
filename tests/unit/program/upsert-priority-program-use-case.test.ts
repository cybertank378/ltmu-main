import { describe, expect, it, vi } from "vitest";
import { RecordAuditLogUseCase } from "../../../src/modules/audit/application/usecases/RecordAuditLogUseCase";
import type { AuditLogRepository } from "../../../src/modules/audit/domain/interfaces/AuditLogInterfaces";
import {
  ProgramValidationError,
  UpsertPriorityProgramUseCase,
} from "../../../src/modules/program/application/usecases/UpsertPriorityProgramUseCase";
import type {
  PriorityProgramRecord,
  PriorityProgramRepository,
} from "../../../src/modules/program/domain/interfaces/PriorityProgramInterfaces";

function createMocks() {
  const programRepo: PriorityProgramRepository = {
    list: vi.fn(),
    findById: vi.fn().mockResolvedValue(null),
    findBySlug: vi.fn().mockResolvedValue(null),
    upsert: vi.fn(),
    deleteById: vi.fn(),
  };

  const auditRepo: AuditLogRepository = {
    create: vi.fn(),
    findById: vi.fn(),
    listRecent: vi.fn(),
    restoreSnapshot: vi.fn(),
  };

  return { programRepo, auditRepo };
}

describe("UpsertPriorityProgramUseCase", () => {
  it("should reject progressPercent less than 0 or greater than 100", async () => {
    // Arrange
    const { programRepo, auditRepo } = createMocks();
    const useCase = new UpsertPriorityProgramUseCase(
      programRepo,
      new RecordAuditLogUseCase(auditRepo),
    );

    // Act & Assert
    await expect(
      useCase.execute({
        title: "Program Invalid Negatif",
        summary: "Ringkasan program dengan progres negatif",
        status: "ONGOING",
        progressPercent: -5,
        targetDistrict: "Cipondoh",
        sortOrder: 0,
        isPublished: true,
        actorId: "editor-1",
        actorRole: "ADMIN_LTMNU",
      }),
    ).rejects.toThrow(ProgramValidationError);

    await expect(
      useCase.execute({
        title: "Program Invalid Lebih dari 100",
        summary: "Ringkasan program dengan progres 105 persen",
        status: "ONGOING",
        progressPercent: 105,
        targetDistrict: "Karawaci",
        sortOrder: 0,
        isPublished: true,
        actorId: "editor-1",
        actorRole: "ADMIN_LTMNU",
      }),
    ).rejects.toThrow(ProgramValidationError);

    expect(programRepo.upsert).not.toHaveBeenCalled();
    expect(auditRepo.create).not.toHaveBeenCalled();
  });

  it("should generate unique slug from title, persist program, and record CREATE audit log", async () => {
    // Arrange
    const { programRepo, auditRepo } = createMocks();
    const savedProgram: PriorityProgramRecord = {
      id: "prog-1",
      title: "Digitalisasi 100 Masjid Kota Tangerang",
      slug: "digitalisasi-100-masjid-kota-tangerang",
      summary: "Pendampingan sistem keuangan dan inventaris masjid.",
      descriptionJson: null,
      status: "ONGOING",
      progressPercent: 65,
      targetDistrict: "Seluruh 13 Kecamatan",
      coverImageUrl: null,
      coverImageAlt: null,
      sortOrder: 1,
      isPublished: true,
      updatedAt: new Date("2026-01-01T00:00:00.000Z"),
    };
    vi.mocked(programRepo.upsert).mockResolvedValue(savedProgram);
    const useCase = new UpsertPriorityProgramUseCase(
      programRepo,
      new RecordAuditLogUseCase(auditRepo),
    );

    // Act
    const result = await useCase.execute({
      title: "Digitalisasi 100 Masjid Kota Tangerang",
      summary: "Pendampingan sistem keuangan dan inventaris masjid.",
      status: "ONGOING",
      progressPercent: 65,
      targetDistrict: "Seluruh 13 Kecamatan",
      sortOrder: 1,
      isPublished: true,
      actorId: "super-1",
      actorRole: "SUPER_ADMIN",
    });

    // Assert
    expect(programRepo.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        slug: "digitalisasi-100-masjid-kota-tangerang",
        progressPercent: 65,
      }),
    );
    expect(auditRepo.create).toHaveBeenCalledWith(
      expect.objectContaining({
        actorId: "super-1",
        entityType: "PriorityProgram",
        entityId: "prog-1",
        action: "CREATE",
      }),
    );
    expect(result.slug).toBe("digitalisasi-100-masjid-kota-tangerang");
  });
});
