import { type NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { BaseController } from "@/core/base/BaseController";
import {
  type CmsActor,
  mapPortalRoleToCmsRole,
} from "@/modules/cms/domain/policies/CmsAuthorizationPolicy";
import type { MediaService } from "@/modules/media/application/services/MediaService";
import { getAuthenticatedActorFromRequest } from "@/security/AuthContext";
import { cmsRateLimiters, extractClientIp } from "@/security/rateLimiter";
import { isAllowedMutationOrigin } from "@/shared/lib/api/apiCsrf";

const updateAltTextSchema = z.object({
  altTextId: z.string().trim().max(250),
  altTextEn: z.string().trim().max(250),
});

async function resolveCmsActor(request: NextRequest): Promise<CmsActor | null> {
  const actor = await getAuthenticatedActorFromRequest(request);
  if (!actor) {
    return null;
  }
  const cmsRole = mapPortalRoleToCmsRole(actor.role);
  if (!cmsRole) {
    return null;
  }
  return { userId: actor.userId, cmsRole };
}

export class MediaController extends BaseController {
  private readonly service: MediaService;

  public constructor(service: MediaService) {
    super();
    this.service = service;
  }

  public async list(request: NextRequest): Promise<NextResponse> {
    const search =
      request.nextUrl.searchParams.get("search")?.trim() || undefined;
    const items = await this.service.list(search);
    return this.ok(items);
  }

  public async upload(request: NextRequest): Promise<NextResponse> {
    if (!isAllowedMutationOrigin(request)) {
      return this.forbidden("Origin permintaan tidak diizinkan.");
    }

    const ip = extractClientIp(request.headers);
    const rate = cmsRateLimiters.mediaUpload.consume(ip);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "TOO_MANY_REQUESTS",
            message: "Terlalu banyak unggahan media. Coba lagi nanti.",
          },
        },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        },
      );
    }

    const actor = await resolveCmsActor(request);
    const formData = await request.formData().catch(() => null);
    if (!formData) {
      return this.badRequest("Payload multipart/form-data tidak valid.");
    }

    const fileEntry = formData.get("file");
    if (!(fileEntry instanceof File)) {
      return this.unprocessableEntity("Field file wajib disertakan.");
    }

    const altTextId = String(formData.get("altTextId") ?? "");
    const altTextEn = String(formData.get("altTextEn") ?? "");
    const arrayBuffer = await fileEntry.arrayBuffer();

    const result = await this.service.upload({
      actor,
      payload: {
        fileName: fileEntry.name,
        mimeType: fileEntry.type || "application/octet-stream",
        buffer: Buffer.from(arrayBuffer),
        altTextId,
        altTextEn,
      },
    });

    if (result.isFailure) {
      return this.fail(result.getError());
    }

    return this.created(result.getValue());
  }

  public async updateAltText(
    request: NextRequest,
    id: string,
  ): Promise<NextResponse> {
    if (!isAllowedMutationOrigin(request)) {
      return this.forbidden("Origin permintaan tidak diizinkan.");
    }

    const actor = await resolveCmsActor(request);
    if (!actor) {
      return this.unauthorized("Autentikasi CMS diperlukan.");
    }

    const body = await request.json().catch(() => null);
    const parsed = updateAltTextSchema.safeParse(body);
    if (!parsed.success) {
      return this.unprocessableEntity("Alt text tidak valid.");
    }

    const updated = await this.service.updateAltText(
      actor,
      id,
      parsed.data.altTextId,
      parsed.data.altTextEn,
    );
    if (!updated) {
      return this.notFound("Media tidak ditemukan.");
    }

    return this.ok(updated);
  }
}
