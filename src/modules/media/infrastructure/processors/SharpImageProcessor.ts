import sharp from "sharp";
import type {
  ImageProcessorPort,
  ProcessedImageResult,
} from "@/modules/media/domain/interfaces/MediaInterfaces";

const RASTER_IMAGE_MIMES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

export class SharpImageProcessor implements ImageProcessorPort {
  public async processToWebpIfImage(
    buffer: Buffer,
    mimeType: string,
  ): Promise<ProcessedImageResult> {
    if (!RASTER_IMAGE_MIMES.has(mimeType)) {
      return {
        buffer,
        mimeType,
        extension: mimeType === "application/pdf" ? "pdf" : "bin",
        width: null,
        height: null,
      };
    }

    const { data, info } = await sharp(buffer)
      .rotate()
      .resize({ width: 1920, withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer({ resolveWithObject: true });

    return {
      buffer: data,
      mimeType: "image/webp",
      extension: "webp",
      width: info.width,
      height: info.height,
    };
  }
}
