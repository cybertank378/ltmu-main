import { type NextRequest, NextResponse } from "next/server";
import { BaseController } from "@/core/base/BaseController";
import { env } from "@/core/config/env";
import type { DraftModeService } from "@/modules/editorial/application/services/DraftModeService";
import { getAdminSession } from "@/security/adminSession";

export class DraftModeController extends BaseController {
  private readonly service: DraftModeService;

  public constructor(service: DraftModeService) {
    super();
    this.service = service;
  }

  public async enable(request: NextRequest): Promise<NextResponse> {
    const token =
      request.cookies.get(env.AUTH_COOKIE_NAME)?.value ??
      request.cookies.get(env.SSO_AUTH_COOKIE_NAME)?.value;
    const isValidLocal = await this.service.verifyAdminToken(token);
    const adminSession = isValidLocal ? null : await getAdminSession();
    if (!isValidLocal && !adminSession) {
      return this.unauthorized(
        "Sesi admin yang valid diperlukan untuk mengaktifkan Draft Mode.",
      );
    }

    const slug = request.nextUrl.searchParams.get("slug")?.trim() ?? "";
    if (!slug || !/^[a-z0-9-]+$/i.test(slug)) {
      return this.badRequest("Parameter slug publikasi tidak valid.");
    }

    await this.service.enableDraftMode();
    return NextResponse.redirect(new URL(`/publikasi/${slug}`, request.url));
  }

  public async disable(request: NextRequest): Promise<NextResponse> {
    await this.service.disableDraftMode();
    const safePath = this.service.sanitizeReturnPath(
      request.nextUrl.searchParams.get("returnTo"),
    );
    return NextResponse.redirect(new URL(safePath, request.url));
  }
}
