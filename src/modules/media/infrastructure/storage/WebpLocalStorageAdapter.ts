import fs from "node:fs/promises";
import path from "node:path";
import type {
  StorageService,
  UploadedImageResult,
  UploadImageInput,
} from "@/modules/media/domain/interfaces/StorageServiceInterfaces";
import {
  processImageToWebp,
  sanitizeFolder,
} from "@/modules/media/infrastructure/processors/WebpImageProcessor";

export class LocalStorageAdapter implements StorageService {
  private readonly rootDir: string;

  public constructor(rootDir = path.join(process.cwd(), "public", "uploads")) {
    this.rootDir = rootDir;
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
    const targetDir = path.join(this.rootDir, folder);
    await fs.mkdir(targetDir, { recursive: true });

    const targetPath = path.join(targetDir, processed.fileName);
    await fs.writeFile(targetPath, processed.buffer);

    const key = `${folder}/${processed.fileName}`;
    return {
      url: `/uploads/${key}`,
      key,
      width: processed.width,
      height: processed.height,
      size: processed.size,
      mimeType: "image/webp",
    };
  }

  public async deleteFile(keyOrUrl: string): Promise<void> {
    const relative = keyOrUrl.replace(/^\/uploads\//, "").replace(/^\/+/, "");
    if (!relative || relative.includes("..")) {
      return;
    }

    const fullPath = path.join(this.rootDir, relative);
    await fs.unlink(fullPath).catch(() => undefined);
  }
}
