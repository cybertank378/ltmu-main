import { revalidatePath, revalidateTag } from "next/cache";
import type { NextRequest, NextResponse } from "next/server";
import { BaseController } from "@/core/base/BaseController";
import { env } from "@/core/config/env";
import { JoseTokenService } from "@/modules/auth/infrastructure/security/JoseTokenService";
import type { ContentService } from "@/modules/cms/application/services/ContentService";
import type { ContentActorContext } from "@/modules/cms/domain/interfaces/ContentInterfaces";
import {
  contentQuerySchema,
  createContentSchema,
  updateContentSchema,
} from "@/modules/cms/infrastructure/validators/content.validator";
import { getAdminSession } from "@/security/adminSession";
import { isAllowedMutationOrigin } from "@/shared/lib/api/apiCsrf";

const tokenService = new JoseTokenService(env.JWT_SECRET, "8h");

export class ContentController extends BaseController {
  private readonly service: ContentService;

  public constructor(service: ContentService) {
    super();
    this.service = service;
  }

  private async resolveActor(
    request: NextRequest,
  ): Promise<ContentActorContext | null> {
    const token =
      request.cookies.get(env.AUTH_COOKIE_NAME)?.value ??
      request.cookies.get(env.SSO_AUTH_COOKIE_NAME)?.value;
    if (token) {
      const payload = await tokenService.verify(token);
      if (payload) {
        return {
          userId: payload.sub,
          role: payload.role,
        };
      }
    }

    const adminSession = await getAdminSession();
    if (!adminSession) {
      return null;
    }

    return {
      userId: adminSession.id,
      role: adminSession.role,
    };
  }

  public async paginate(request: NextRequest): Promise<NextResponse> {
    const rawParams = Object.fromEntries(
      request.nextUrl.searchParams.entries(),
    );
    const parsed = contentQuerySchema.safeParse(rawParams);
    if (!parsed.success) {
      return this.unprocessableEntity(
        "Parameter query konten tidak valid.",
        parsed.error.flatten().fieldErrors,
      );
    }

    const result = await this.service.paginate(parsed.data, { sections: true });
    if (result.isFailure) {
      return this.fail(result.getError());
    }
    return this.ok(result.getValue());
  }

  public async getById(id: string): Promise<NextResponse> {
    const result = await this.service.getById(id, { sections: true });
    if (result.isFailure) {
      return this.fail(result.getError());
    }
    return this.ok(result.getValue());
  }

  public async create(request: NextRequest): Promise<NextResponse> {
    if (!isAllowedMutationOrigin(request)) {
      return this.forbidden("Origin permintaan tidak diizinkan (CSRF check).");
    }

    const actor = await this.resolveActor(request);
    if (!actor) {
      return this.unauthorized("Sesi autentikasi diperlukan.");
    }

    const body: unknown = await request.json().catch(() => null);
    const parsed = createContentSchema.safeParse(body);
    if (!parsed.success) {
      return this.unprocessableEntity(
        "Validasi pembuatan konten gagal.",
        parsed.error.flatten().fieldErrors,
      );
    }

    const result = await this.service.create(parsed.data, actor);
    if (result.isFailure) {
      return this.fail(result.getError());
    }

    revalidateTag("cms:pages", { expire: 0 });
    revalidatePath("/dashboard/contents");
    revalidatePath("/");
    revalidatePath("/id");
    revalidatePath("/en");
    return this.created(result.getValue());
  }

  public async update(request: NextRequest, id: string): Promise<NextResponse> {
    if (!isAllowedMutationOrigin(request)) {
      return this.forbidden("Origin permintaan tidak diizinkan (CSRF check).");
    }

    const actor = await this.resolveActor(request);
    if (!actor) {
      return this.unauthorized("Sesi autentikasi diperlukan.");
    }

    const body: unknown = await request.json().catch(() => null);
    const parsed = updateContentSchema.safeParse(body);
    if (!parsed.success) {
      return this.unprocessableEntity(
        "Validasi pembaruan konten gagal.",
        parsed.error.flatten().fieldErrors,
      );
    }

    const result = await this.service.update(id, parsed.data, actor);
    if (result.isFailure) {
      return this.fail(result.getError());
    }

    revalidateTag("cms:pages", { expire: 0 });
    revalidatePath("/dashboard/contents");
    revalidatePath("/");
    revalidatePath("/id");
    revalidatePath("/en");
    return this.ok(result.getValue());
  }

  public async delete(request: NextRequest, id: string): Promise<NextResponse> {
    if (!isAllowedMutationOrigin(request)) {
      return this.forbidden("Origin permintaan tidak diizinkan (CSRF check).");
    }

    const actor = await this.resolveActor(request);
    if (!actor) {
      return this.unauthorized("Sesi autentikasi diperlukan.");
    }

    const result = await this.service.delete(id, actor);
    if (result.isFailure) {
      return this.fail(result.getError());
    }

    revalidateTag("cms:pages", { expire: 0 });
    revalidatePath("/dashboard/contents");
    revalidatePath("/");
    revalidatePath("/id");
    revalidatePath("/en");
    return this.ok(result.getValue());
  }

  public async restore(
    request: NextRequest,
    id: string,
  ): Promise<NextResponse> {
    if (!isAllowedMutationOrigin(request)) {
      return this.forbidden("Origin permintaan tidak diizinkan (CSRF check).");
    }

    const actor = await this.resolveActor(request);
    if (!actor) {
      return this.unauthorized("Sesi autentikasi diperlukan.");
    }

    const result = await this.service.restore(id, actor);
    if (result.isFailure) {
      return this.fail(result.getError());
    }

    revalidateTag("cms:pages", { expire: 0 });
    revalidatePath("/dashboard/contents");
    revalidatePath("/");
    revalidatePath("/id");
    revalidatePath("/en");
    return this.ok(result.getValue());
  }
}
