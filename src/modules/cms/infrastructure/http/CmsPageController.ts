import { revalidateTag } from "next/cache";
import type { NextRequest, NextResponse } from "next/server";
import { BaseController } from "@/core/base/BaseController";
import type { CmsPageService } from "@/modules/cms/application/services/CmsPageService";
import {
  type CmsActor,
  mapPortalRoleToCmsRole,
} from "@/modules/cms/domain/policies/CmsAuthorizationPolicy";
import { upsertCmsPageSchema } from "@/modules/cms/infrastructure/validators/cmsPage.validator";
import { getAuthenticatedActorFromRequest } from "@/security/AuthContext";
import { isAllowedMutationOrigin } from "@/shared/lib/api/apiCsrf";

export const CMS_PAGES_CACHE_TAG = "cms-pages";

async function resolveCmsActor(request: NextRequest): Promise<CmsActor | null> {
  const actor = await getAuthenticatedActorFromRequest(request);
  if (!actor) {
    return null;
  }
  const cmsRole = mapPortalRoleToCmsRole(actor.role);
  return cmsRole ? { userId: actor.userId, cmsRole } : null;
}

export class CmsPageController extends BaseController {
  private readonly service: CmsPageService;

  public constructor(service: CmsPageService) {
    super();
    this.service = service;
  }

  public async getPage(request: NextRequest): Promise<NextResponse> {
    const slug = request.nextUrl.searchParams.get("slug")?.trim() || "home";
    const locale = request.nextUrl.searchParams.get("locale")?.trim() || "id";

    const result = await this.service.getPage({ slug, locale });
    if (result.isFailure) {
      return this.fail(result.getError());
    }
    return this.ok(result.getValue());
  }

  public async upsertPage(request: NextRequest): Promise<NextResponse> {
    if (!isAllowedMutationOrigin(request)) {
      return this.forbidden("Origin permintaan tidak diizinkan.");
    }

    const actor = await resolveCmsActor(request);
    const body = await request.json().catch(() => null);
    const parsed = upsertCmsPageSchema.safeParse(body);
    if (!parsed.success) {
      return this.unprocessableEntity("Validasi halaman CMS gagal.");
    }

    const result = await this.service.upsertPage({
      actor,
      payload: parsed.data,
    });
    if (result.isFailure) {
      return this.fail(result.getError());
    }

    revalidateTag(CMS_PAGES_CACHE_TAG, { expire: 0 });
    return this.ok(result.getValue());
  }
}
