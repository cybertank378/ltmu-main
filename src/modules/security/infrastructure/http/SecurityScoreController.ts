import type { NextRequest, NextResponse } from "next/server";
import { BaseController } from "@/core/base/BaseController";
import { SITE_URL } from "@/core/seo/metadata";
import type { SecurityScoreService } from "@/modules/security/application/services/SecurityScoreService";
import { getAuthenticatedActorFromRequest } from "@/security/AuthContext";

export class SecurityScoreController extends BaseController {
  private readonly service: SecurityScoreService;

  public constructor(service: SecurityScoreService) {
    super();
    this.service = service;
  }

  public async getScore(request: NextRequest): Promise<NextResponse> {
    const actor = await getAuthenticatedActorFromRequest(request);
    if (!actor) {
      return this.unauthorized("Sesi autentikasi diperlukan.");
    }

    if (actor.role !== "SuperAdmin") {
      return this.forbidden(
        "Hanya SUPER_ADMIN yang dapat mengakses Skor Keamanan.",
      );
    }

    const result = await this.service.getScore(SITE_URL);
    return this.ok(result);
  }
}
