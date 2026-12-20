import { describe, expect, it, vi } from "vitest";
import { UnauthorizedRoleError } from "../../../src/core/errors/AuthError";
import { RecordAuditLogUseCase } from "../../../src/modules/audit/application/usecases/RecordAuditLogUseCase";
import { RollbackEntityUseCase } from "../../../src/modules/audit/application/usecases/RollbackEntityUseCase";
import type {
  AuditLogRecord,
  AuditLogRepository,
} from "../../../src/modules/audit/domain/interfaces/AuditLogInterfaces";

function createMockAuditRepo(): AuditLogRepository {
  return {
    create: vi.fn(),
    findById: vi.fn(),
    listRecent: vi.fn(),
    restoreSnapshot: vi.fn(),
  };
}

describe("RecordAuditLogUseCase & RollbackEntityUseCase", () => {
  it("should record an audit log entry with before/after snapshots", async () => {
    // Arrange
    const repo = createMockAuditRepo();
    const expectedRecord: AuditLogRecord = {
      id: "log-1",
      actorId: "admin-1",
      actorRole: "SUPER_ADMIN",
      entityType: "HeroSlide",
      entityId: "slide-1",
      action: "UPDATE",
      beforeSnapshot: { title: "Judul Lama" },
      afterSnapshot: { title: "Judul Baru" },
      ipAddress: "127.0.0.1",
      createdAt: new Date("2026-01-01T00:00:00.000Z"),
    };
    vi.mocked(repo.create).mockResolvedValue(expectedRecord);
    const useCase = new RecordAuditLogUseCase(repo);

    // Act
    const result = await useCase.execute({
      actorId: "admin-1",
      actorRole: "SUPER_ADMIN",
      entityType: "HeroSlide",
      entityId: "slide-1",
      action: "UPDATE",
      beforeSnapshot: { title: "Judul Lama" },
      afterSnapshot: { title: "Judul Baru" },
      ipAddress: "127.0.0.1",
    });

    // Assert
    expect(repo.create).toHaveBeenCalledTimes(1);
    expect(result.id).toBe("log-1");
    expect(result.action).toBe("UPDATE");
  });

  it("should reject rollback when actor role is not SUPER_ADMIN", async () => {
    // Arrange
    const repo = createMockAuditRepo();
    const rollbackUseCase = new RollbackEntityUseCase(repo);

    // Act & Assert
    await expect(
      rollbackUseCase.execute({
        auditLogId: "log-1",
        actorId: "editor-1",
        actorRole: "ADMIN_LTMNU",
      }),
    ).rejects.toThrow(UnauthorizedRoleError);
    expect(repo.findById).not.toHaveBeenCalled();
    expect(repo.restoreSnapshot).not.toHaveBeenCalled();
  });

  it("should restore previous snapshot and create ROLLBACK audit entry for SUPER_ADMIN", async () => {
    // Arrange
    const repo = createMockAuditRepo();
    vi.mocked(repo.findById).mockResolvedValue({
      id: "log-1",
      actorId: "editor-1",
      actorRole: "ADMIN_LTMNU",
      entityType: "HeroSlide",
      entityId: "slide-1",
      action: "UPDATE",
      beforeSnapshot: { title: "Judul Sebelumnya" },
      afterSnapshot: { title: "Judul Salah" },
      ipAddress: null,
      createdAt: new Date("2026-01-01T00:00:00.000Z"),
    });
    vi.mocked(repo.restoreSnapshot).mockResolvedValue(true);
    vi.mocked(repo.create).mockResolvedValue({
      id: "log-rollback-1",
      actorId: "super-1",
      actorRole: "SUPER_ADMIN",
      entityType: "HeroSlide",
      entityId: "slide-1",
      action: "ROLLBACK",
      beforeSnapshot: { title: "Judul Salah" },
      afterSnapshot: { title: "Judul Sebelumnya" },
      ipAddress: null,
      createdAt: new Date("2026-01-02T00:00:00.000Z"),
    });
    const rollbackUseCase = new RollbackEntityUseCase(repo);

    // Act
    const result = await rollbackUseCase.execute({
      auditLogId: "log-1",
      actorId: "super-1",
      actorRole: "SUPER_ADMIN",
    });

    // Assert
    expect(repo.restoreSnapshot).toHaveBeenCalledWith("HeroSlide", "slide-1", {
      title: "Judul Sebelumnya",
    });
    expect(repo.create).toHaveBeenCalledWith(
      expect.objectContaining({
        action: "ROLLBACK",
        entityType: "HeroSlide",
        entityId: "slide-1",
      }),
    );
    expect(result.action).toBe("ROLLBACK");
  });
});
