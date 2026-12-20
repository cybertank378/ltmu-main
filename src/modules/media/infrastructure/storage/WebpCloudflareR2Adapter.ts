import type { CloudflareR2StorageService } from "@/core/utils/CloudflareR2StorageService";
import type {
  StorageService,
  UploadedImageResult,
  UploadImageInput,
} from "@/modules/media/domain/interfaces/StorageServiceInterfaces";
import {
  processImageToWebp,
  sanitizeFolder,
} from "@/modules/media/infrastructure/processors/WebpImageProcessor";

export class WebpCloudflareR2Adapter implements StorageService {
  private readonly storage: CloudflareR2StorageService;
  private readonly publicBaseUrl: string | null;

  public constructor(
    storage: CloudflareR2StorageService,
    publicBaseUrl?: string | null,
  ) {
    this.storage = storage;
    this.publicBaseUrl = publicBaseUrl
      ? publicBaseUrl.trim().replace(/\/+$/, "")
      : null;
  }

  public async uploadImage(
    input: UploadImageInput,
  ): Promise<UploadedImageResult> {
    const processed = await processImageToWebp(
      input.buffer,
      input.mimeType,
      input.originalFilename,
    );
    const folder = sanitizeFolder(input.folder);

    const stored = await this.storage.save(processed.buffer, "webp", {
      contentType: "image/webp",
      folder,
    });

    const url = this.storage.resolvePublicUrl(stored.storageKey);

    return {
      url,
      key: stored.storageKey,
      width: processed.width,
      height: processed.height,
      size: stored.sizeBytes,
      mimeType: "image/webp",
    };
  }

  public async deleteFile(keyOrUrl: string): Promise<void> {
    let key = keyOrUrl.trim();
    if (!key) {
      return;
    }

    if (this.publicBaseUrl && key.startsWith(this.publicBaseUrl)) {
      key = key.slice(this.publicBaseUrl.length).replace(/^\/+/, "");
    } else if (key.startsWith("http://") || key.startsWith("https://")) {
      try {
        const parsed = new URL(key);
        key = parsed.pathname.replace(/^\/+/, "");
      } catch {
        return;
      }
    } else {
      key = key.replace(/^\/+/, "");
    }

    if (!key) {
      return;
    }

    await this.storage.remove(key);
  }
}
