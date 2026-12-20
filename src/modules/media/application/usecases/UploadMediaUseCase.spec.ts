import { describe, expect, it, vi } from "vitest";
import { UploadMediaUseCase } from "@/modules/media/application/usecases/UploadMediaUseCase";
import { MAX_MEDIA_SIZE_BYTES } from "@/modules/media/domain/dto/MediaDTO";
import type {
  ImageProcessorPort,
  MediaRepositoryPort,
  MediaStoragePort,
} from "@/modules/media/domain/interfaces/MediaInterfaces";
import type { AuditLoggerPort } from "@/security/auditLogger";

function createMocks() {
  const repository: MediaRepositoryPort = {
    create: vi.fn(),
    list: vi.fn(),
    updateAltText: vi.fn(),
  };
  const storage: MediaStoragePort = {
    upload: vi.fn(),
    delete: vi.fn(),
  };
  const imageProcessor: ImageProcessorPort = {
    processToWebpIfImage: vi.fn(),
  };
  const auditLogger: AuditLoggerPort = {
    record: vi.fn().mockResolvedValue(undefined),
  };
  return { repository, storage, imageProcessor, auditLogger };
}

describe("UploadMediaUseCase", () => {
  it("should convert uploaded image to WebP, store it, save metadata, and record AuditLog", async () => {
    // Arrange
    const mocks = createMocks();
    const webpBuffer = Buffer.from("webp-optimized-bytes");
    vi.mocked(mocks.imageProcessor.processToWebpIfImage).mockResolvedValue({
      buffer: webpBuffer,
      mimeType: "image/webp",
      extension: "webp",
      width: 1200,
      height: 800,
    });
    vi.mocked(mocks.storage.upload).mockResolvedValue({
      storageKey: "masjid-hero-1234abcd.webp",
      publicUrl: "/uploads/media/masjid-hero-1234abcd.webp",
      storageProvider: "LOCAL",
    });
    vi.mocked(mocks.repository.create).mockImplementation(async (data) => ({
      id: "med-01",
      ...data,
      createdAt: "2026-12-14T11:00:00.000Z",
    }));

    const useCase = new UploadMediaUseCase(mocks);

    // Act
    const result = await useCase.execute({
      actor: { userId: "usr-ed", cmsRole: "ADMIN_LTMNU" },
      payload: {
        fileName: "Masjid Hero.png",
        mimeType: "image/png",
        buffer: Buffer.from("raw-png-bytes"),
        altTextId: "Tampak depan Masjid Raya",
        altTextEn: "Front view of Grand Mosque",
      },
    });

    // Assert
    expect(result.isSuccess).toBe(true);
    expect(result.getValue().mimeType).toBe("image/webp");
    expect(result.getValue().width).toBe(1200);
    expect(result.getValue().altTextEn).toBe("Front view of Grand Mosque");
    expect(mocks.auditLogger.record).toHaveBeenCalledOnce();
  });

  it("should reject unsupported MIME type with 415 UNSUPPORTED_MEDIA_TYPE", async () => {
    // Arrange
    const mocks = createMocks();
    const useCase = new UploadMediaUseCase(mocks);

    // Act
    const result = await useCase.execute({
      actor: { userId: "usr-ed", cmsRole: "ADMIN_LTMNU" },
      payload: {
        fileName: "malicious.svg",
        mimeType: "image/svg+xml",
        buffer: Buffer.from("<svg><script>alert(1)</script></svg>"),
      },
    });

    // Assert
    expect(result.isFailure).toBe(true);
    expect(result.getError().code).toBe("UNSUPPORTED_MEDIA_TYPE");
    expect(result.getError().statusCode).toBe(415);
  });

  it("should reject files exceeding 5MB with 413 PAYLOAD_TOO_LARGE", async () => {
    // Arrange
    const mocks = createMocks();
    const useCase = new UploadMediaUseCase(mocks);

    // Act
    const result = await useCase.execute({
      actor: { userId: "usr-ed", cmsRole: "ADMIN_LTMNU" },
      payload: {
        fileName: "huge-photo.jpg",
        mimeType: "image/jpeg",
        buffer: Buffer.alloc(MAX_MEDIA_SIZE_BYTES + 1),
      },
    });

    // Assert
    expect(result.isFailure).toBe(true);
    expect(result.getError().code).toBe("PAYLOAD_TOO_LARGE");
    expect(result.getError().statusCode).toBe(413);
  });
});
