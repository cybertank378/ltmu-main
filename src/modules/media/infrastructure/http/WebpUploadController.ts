import { type NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { BaseController } from "@/core/base/BaseController";
import { env } from "@/core/config/env";
import { logger } from "@/libs/logger";
import type { TokenService } from "@/modules/auth/domain/interfaces/TokenServiceInterfaces";
import type { WebpUploadService } from "@/modules/media/application/services/WebpUploadService";
import { ImageValidationError } from "@/modules/media/infrastructure/processors/WebpImageProcessor";
import { getAdminSession } from "@/security/adminSession";
import { mediaUploadRateLimiter } from "@/security/slidingWindowRateLimiter";

const uploadMetaSchema = z.object({
  folder: z
    .string()
    .regex(/^[a-zA-Z0-9_-]{1,40}$/, "Nama folder tidak valid.")
    .optional(),
});

export class WebpUploadController extends BaseController {
  private readonly service: WebpUploadService;
  private readonly tokenService: TokenService;

  public constructor(service: WebpUploadService, tokenService: TokenService) {
    super();
    this.service = service;
    this.tokenService = tokenService;
  }

  public async upload(request: NextRequest): Promise<NextResponse> {
    const sessionToken =
      request.cookies.get(env.AUTH_COOKIE_NAME)?.value ??
      request.cookies.get(env.SSO_AUTH_COOKIE_NAME)?.value;
    if (!sessionToken) {
      return NextResponse.json(
        { error: "Sesi admin tidak ditemukan." },
        { status: 401 },
      );
    }

    const localSession = await this.tokenService.verify(sessionToken);
    const adminSession = localSession ? null : await getAdminSession();
    const actorId = localSession?.sub ?? adminSession?.id ?? null;

    if (!actorId) {
      return NextResponse.json(
        { error: "Sesi admin tidak valid atau kedaluwarsa." },
        { status: 401 },
      );
    }

    const uploadQuota = mediaUploadRateLimiter.consume(`upload:${actorId}`);
    if (!uploadQuota.allowed) {
      logger.warn("media_upload_rate_limited", { actorId });
      return NextResponse.json(
        { error: "Batas unggah media tercapai. Coba lagi beberapa menit." },
        {
          status: 429,
          headers: { "Retry-After": String(uploadQuota.retryAfterSeconds) },
        },
      );
    }

    const formData = await request.formData().catch(() => null);
    if (!formData) {
      return NextResponse.json(
        { error: "Payload multipart/form-data tidak valid." },
        { status: 400 },
      );
    }

    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Field file gambar wajib disertakan." },
        { status: 400 },
      );
    }

    const rawFolder = formData.get("folder");
    const parsedMeta = uploadMetaSchema.safeParse({
      folder: typeof rawFolder === "string" ? rawFolder : undefined,
    });

    if (!parsedMeta.success) {
      return NextResponse.json(
        { error: "Parameter folder tidak valid." },
        { status: 422 },
      );
    }

    try {
      const arrayBuffer = await file.arrayBuffer();
      const uploaded = await this.service.uploadImage({
        buffer: Buffer.from(arrayBuffer),
        mimeType: file.type,
        originalFilename: file.name,
        folder: parsedMeta.data.folder,
      });

      return NextResponse.json(
        {
          url: uploaded.url,
          width: uploaded.width,
          height: uploaded.height,
          size: uploaded.size,
        },
        { status: 201 },
      );
    } catch (error: unknown) {
      if (error instanceof ImageValidationError) {
        return NextResponse.json({ error: error.message }, { status: 422 });
      }
      logger.error("media_upload_failed", {
        error:
          error instanceof Error
            ? { name: error.name, message: error.message }
            : String(error),
        actorId,
        folder: parsedMeta.data.folder ?? null,
        mimeType: file.type,
        size: file.size,
      });
      return NextResponse.json(
        { error: "Gagal mengunggah dan mengonversi gambar ke WebP." },
        { status: 500 },
      );
    }
  }
}
