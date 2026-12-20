import sharp from "sharp";
import { describe, expect, it, vi } from "vitest";
import type { CloudflareR2StorageService } from "@/core/utils/CloudflareR2StorageService";
import { WebpCloudflareR2Adapter } from "@/modules/media/infrastructure/storage/WebpCloudflareR2Adapter";

describe("WebpCloudflareR2Adapter", () => {
  it("should convert uploaded image to WebP and store it in Cloudflare R2 under hero folder", async () => {
    // Arrange
    const pngBuffer = await sharp({
      create: {
        width: 120,
        height: 80,
        channels: 3,
        background: { r: 4, g: 120, b: 87 },
      },
    })
      .png()
      .toBuffer();

    const saveMock = vi.fn().mockResolvedValue({
      storageKey: "ltmnu-portal/hero/test-slide.webp",
      sizeBytes: 1024,
    });
    const resolvePublicUrlMock = vi
      .fn()
      .mockReturnValue(
        "https://pub-example.r2.dev/ltmnu-portal/hero/test-slide.webp",
      );
    const removeMock = vi.fn().mockResolvedValue(undefined);

    const mockR2Storage = {
      save: saveMock,
      resolvePublicUrl: resolvePublicUrlMock,
      remove: removeMock,
    } as unknown as CloudflareR2StorageService;

    const adapter = new WebpCloudflareR2Adapter(
      mockR2Storage,
      "https://pub-example.r2.dev",
    );

    // Act
    const result = await adapter.uploadImage({
      buffer: pngBuffer,
      mimeType: "image/png",
      originalFilename: "banner-masjid.png",
      folder: "hero",
    });

    // Assert
    expect(saveMock).toHaveBeenCalledTimes(1);
    const [, extension, options] = saveMock.mock.calls[0] as [
      Uint8Array,
      string,
      { contentType: string; folder: string },
    ];
    expect(extension).toBe("webp");
    expect(options).toEqual({ contentType: "image/webp", folder: "hero" });
    expect(result.url).toBe(
      "https://pub-example.r2.dev/ltmnu-portal/hero/test-slide.webp",
    );
    expect(result.mimeType).toBe("image/webp");
    expect(result.width).toBe(120);
    expect(result.height).toBe(80);
  });

  it("should strip publicBaseUrl and remove object key from Cloudflare R2", async () => {
    // Arrange
    const removeMock = vi.fn().mockResolvedValue(undefined);
    const mockR2Storage = {
      remove: removeMock,
    } as unknown as CloudflareR2StorageService;

    const adapter = new WebpCloudflareR2Adapter(
      mockR2Storage,
      "https://pub-example.r2.dev",
    );

    // Act
    await adapter.deleteFile(
      "https://pub-example.r2.dev/ltmnu-portal/hero/old-slide.webp",
    );

    // Assert
    expect(removeMock).toHaveBeenCalledWith("ltmnu-portal/hero/old-slide.webp");
  });
});
