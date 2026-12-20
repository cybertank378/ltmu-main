import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import type {
  MediaStoragePort,
  StorageUploadResult,
} from "@/modules/media/domain/interfaces/MediaInterfaces";

export class LocalStorageAdapter implements MediaStoragePort {
  private readonly rootDir: string;
  private readonly publicUrlPrefix: string;

  public constructor(rootDir: string, publicUrlPrefix = "/uploads/media") {
    this.rootDir = path.resolve(rootDir);
    this.publicUrlPrefix = publicUrlPrefix.replace(/\/+$/, "");
  }

  private resolveSafeTarget(key: string): string {
    const cleanKey = path.basename(key);
    const target = path.resolve(this.rootDir, cleanKey);
    const rootWithSep = this.rootDir.endsWith(path.sep)
      ? this.rootDir
      : `${this.rootDir}${path.sep}`;

    if (!target.startsWith(rootWithSep)) {
      throw new Error("Jalur penyimpanan media lokal tidak valid.");
    }
    return target;
  }

  public async upload(params: {
    readonly key: string;
    readonly buffer: Buffer;
    readonly mimeType: string;
  }): Promise<StorageUploadResult> {
    await mkdir(this.rootDir, { recursive: true });
    const safeKey = path.basename(params.key);
    const targetPath = this.resolveSafeTarget(safeKey);
    await writeFile(targetPath, params.buffer);

    return {
      storageKey: safeKey,
      publicUrl: `${this.publicUrlPrefix}/${safeKey}`,
      storageProvider: "LOCAL",
    };
  }

  public async delete(storageKey: string): Promise<void> {
    const targetPath = this.resolveSafeTarget(storageKey);
    await unlink(targetPath).catch(() => undefined);
  }
}
