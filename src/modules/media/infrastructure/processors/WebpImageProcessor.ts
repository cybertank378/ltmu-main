import crypto from "node:crypto";
import sharp from "sharp";

export const ALLOWED_IMAGE_MIME_TYPES: ReadonlySet<string> = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_IMAGE_WIDTH_PX = 1920;
export const WEBP_QUALITY = 80;

export class ImageValidationError extends Error {
  public readonly code: "INVALID_MIME_TYPE" | "FILE_TOO_LARGE" | "EMPTY_FILE";

  public constructor(
    code: "INVALID_MIME_TYPE" | "FILE_TOO_LARGE" | "EMPTY_FILE",
    message: string,
  ) {
    super(message);
    this.name = "ImageValidationError";
    this.code = code;
  }
}

export interface ProcessedWebpImage {
  readonly buffer: Buffer;
  readonly width: number;
  readonly height: number;
  readonly size: number;
  readonly fileName: string;
}

export function validateImageUpload(mimeType: string, sizeBytes: number): void {
  if (sizeBytes <= 0) {
    throw new ImageValidationError(
      "EMPTY_FILE",
      "File gambar tidak boleh kosong.",
    );
  }

  if (!ALLOWED_IMAGE_MIME_TYPES.has(mimeType)) {
    throw new ImageValidationError(
      "INVALID_MIME_TYPE",
      "Format gambar harus JPEG, PNG, atau WebP.",
    );
  }

  if (sizeBytes > MAX_IMAGE_SIZE_BYTES) {
    throw new ImageValidationError(
      "FILE_TOO_LARGE",
      "Ukuran gambar maksimal 5 MB.",
    );
  }
}

export function sanitizeFolder(folder?: string): string {
  if (!folder) {
    return "media";
  }
  const cleaned = folder
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, "")
    .slice(0, 40);
  return cleaned.length > 0 ? cleaned : "media";
}

export async function processImageToWebp(
  buffer: Buffer,
  mimeType: string,
  originalFilename: string,
): Promise<ProcessedWebpImage> {
  validateImageUpload(mimeType, buffer.byteLength);

  const safeBase = originalFilename
    .replace(/\.[^/.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);

  const uniqueSuffix = crypto.randomBytes(6).toString("hex");
  const fileName = `${safeBase || "image"}-${uniqueSuffix}.webp`;

  const { data, info } = await sharp(buffer)
    .rotate()
    .resize({
      width: MAX_IMAGE_WIDTH_PX,
      withoutEnlargement: true,
    })
    .webp({ quality: WEBP_QUALITY })
    .toBuffer({ resolveWithObject: true });

  return {
    buffer: data,
    width: info.width,
    height: info.height,
    size: info.size,
    fileName,
  };
}
