import { describe, expect, it } from "vitest";
import {
  ImageValidationError,
  MAX_IMAGE_SIZE_BYTES,
  validateImageUpload,
} from "../../../src/modules/media/infrastructure/processors/WebpImageProcessor";

describe("validateImageUpload", () => {
  it("should reject unsupported MIME types such as SVG or executable files", () => {
    // Arrange
    const svgMime = "image/svg+xml";
    const validSize = 1024;

    // Act & Assert
    expect(() => validateImageUpload(svgMime, validSize)).toThrow(
      ImageValidationError,
    );
    expect(() => validateImageUpload("application/pdf", validSize)).toThrow(
      "Format gambar harus JPEG, PNG, atau WebP.",
    );
  });

  it("should reject files exceeding the 5 MB size limit", () => {
    // Arrange
    const oversizedBytes = MAX_IMAGE_SIZE_BYTES + 1;

    // Act & Assert
    expect(() => validateImageUpload("image/jpeg", oversizedBytes)).toThrow(
      "Ukuran gambar maksimal 5 MB.",
    );
  });

  it("should reject empty files (0 bytes)", () => {
    // Arrange
    const emptyBytes = 0;

    // Act & Assert
    expect(() => validateImageUpload("image/png", emptyBytes)).toThrow(
      "File gambar tidak boleh kosong.",
    );
  });

  it("should accept valid JPEG, PNG, and WebP images within 5 MB", () => {
    // Arrange
    const validSize = 2 * 1024 * 1024;

    // Act & Assert
    expect(() => validateImageUpload("image/jpeg", validSize)).not.toThrow();
    expect(() => validateImageUpload("image/png", validSize)).not.toThrow();
    expect(() => validateImageUpload("image/webp", validSize)).not.toThrow();
  });
});
