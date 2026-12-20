import { describe, expect, it, vi } from "vitest";
import { UnauthorizedRoleError } from "../../../src/core/errors/AuthError";
import { RecordAuditLogUseCase } from "../../../src/modules/audit/application/usecases/RecordAuditLogUseCase";
import type { AuditLogRepository } from "../../../src/modules/audit/domain/interfaces/AuditLogInterfaces";
import { UpsertHeroSlideUseCase } from "../../../src/modules/hero/application/usecases/UpsertHeroSlideUseCase";
import type {
  HeroSlideRecord,
  HeroSlideRepository,
} from "../../../src/modules/hero/domain/interfaces/HeroSlideInterfaces";

describe("UpsertHeroSlideUseCase", () => {
  it("should save a new hero slide and record CREATE audit log", async () => {
    // Arrange
    const heroRepo: HeroSlideRepository = {
      listAll: vi.fn(),
      findById: vi.fn().mockResolvedValue(null),
      upsert: vi.fn(),
      deleteById: vi.fn(),
    };
    const auditRepo: AuditLogRepository = {
      create: vi.fn(),
      findById: vi.fn(),
      listRecent: vi.fn(),
      restoreSnapshot: vi.fn(),
    };

    const savedSlide: HeroSlideRecord = {
      id: "slide-101",
      title: "Kemakmuran Masjid Kota Tangerang",
      subtitle: "Sinergi 13 Kecamatan & 104 Kelurahan",
      imageUrl: "/uploads/hero/masjid.webp",
      imageAlt: "Masjid Kota Tangerang",
      ctaLabel: "Lihat Program",
      ctaHref: "/program/kegiatan",
      sortOrder: 1,
      isActive: true,
      updatedAt: new Date("2026-01-01T00:00:00.000Z"),
    };
    vi.mocked(heroRepo.upsert).mockResolvedValue(savedSlide);

    const auditUseCase = new RecordAuditLogUseCase(auditRepo);
    const useCase = new UpsertHeroSlideUseCase(heroRepo, auditUseCase);

    // Act
    const result = await useCase.execute({
      data: {
        title: savedSlide.title,
        subtitle: savedSlide.subtitle,
        imageUrl: savedSlide.imageUrl,
        imageAlt: savedSlide.imageAlt,
        ctaLabel: savedSlide.ctaLabel,
        ctaHref: savedSlide.ctaHref,
        sortOrder: 1,
        isActive: true,
      },
      actorId: "editor-1",
      actorRole: "ADMIN_LTMNU",
    });

    // Assert
    expect(result.id).toBe("slide-101");
    expect(heroRepo.upsert).toHaveBeenCalledTimes(1);
    expect(auditRepo.create).toHaveBeenCalledWith(
      expect.objectContaining({
        actorId: "editor-1",
        actorRole: "ADMIN_LTMNU",
        entityType: "HeroSlide",
        entityId: "slide-101",
        action: "CREATE",
      }),
    );
  });

  it("should throw UnauthorizedRoleError when non-official role attempts to modify HeroSlide", async () => {
    // Arrange
    const heroRepo: HeroSlideRepository = {
      listAll: vi.fn(),
      findById: vi.fn(),
      upsert: vi.fn(),
      deleteById: vi.fn(),
    };
    const auditRepo: AuditLogRepository = {
      create: vi.fn(),
      findById: vi.fn(),
      listRecent: vi.fn(),
      restoreSnapshot: vi.fn(),
    };
    const useCase = new UpsertHeroSlideUseCase(
      heroRepo,
      new RecordAuditLogUseCase(auditRepo),
    );

    // Act & Assert
    await expect(
      useCase.execute({
        data: {
          title: "Unauthorized Slide",
          subtitle: "Should be blocked",
          imageUrl: "/uploads/hero/x.webp",
          imageAlt: "Blocked",
          sortOrder: 0,
          isActive: true,
        },
        actorId: "guest-1",
        actorRole: "PUBLIC" as unknown as "ADMIN_LTMNU",
      }),
    ).rejects.toThrow(UnauthorizedRoleError);
    expect(heroRepo.upsert).not.toHaveBeenCalled();
    expect(auditRepo.create).not.toHaveBeenCalled();
  });
});
