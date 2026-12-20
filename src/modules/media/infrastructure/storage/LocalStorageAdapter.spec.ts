import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { LocalStorageAdapter } from "@/modules/media/infrastructure/storage/LocalStorageAdapter";

describe("LocalStorageAdapter", () => {
  it("should safely upload to local directory, strip path traversal, and delete cleanly", async () => {
    // Arrange
    const tempDir = await mkdtemp(path.join(os.tmpdir(), "ltmnu-media-"));
    const adapter = new LocalStorageAdapter(tempDir, "/uploads/media");
    const payload = Buffer.from("safe-webp-content");

    try {
      // Act
      const uploaded = await adapter.upload({
        key: "../../traversal-attempt.webp",
        buffer: payload,
        mimeType: "image/webp",
      });
      const written = await readFile(path.join(tempDir, uploaded.storageKey));
      await adapter.delete(uploaded.storageKey);

      // Assert
      expect(uploaded.storageKey).toBe("traversal-attempt.webp");
      expect(uploaded.publicUrl).toBe("/uploads/media/traversal-attempt.webp");
      expect(uploaded.storageProvider).toBe("LOCAL");
      expect(written.toString("utf8")).toBe("safe-webp-content");
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });
});
