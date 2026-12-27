import { revalidateTag } from "next/cache";
import type { NextRequest, NextResponse } from "next/server";
import { BaseController } from "@/core/base/BaseController";
import type { PublicationService } from "@/modules/publications/application/services/PublicationService";
import {
  createPublicationSchema,
  formatPublicationZodErrors,
  listPublicationsQuerySchema,
} from "@/modules/publications/infrastructure/validators/publicationValidators";

export const PUBLICATIONS_CACHE_TAG = "publications";

export class PublicationController extends BaseController {
  private readonly publicationService: PublicationService;

  public constructor(publicationService: PublicationService) {
    super();
    this.publicationService = publicationService;
  }

  public async list(request: NextRequest): Promise<NextResponse> {
    const params = Object.fromEntries(request.nextUrl.searchParams.entries());
    const parsed = listPublicationsQuerySchema.safeParse(params);
    if (!parsed.success) {
      return this.unprocessableEntity(
        "Parameter pencarian publikasi tidak valid.",
        formatPublicationZodErrors(parsed.error),
      );
    }

    const result = await this.publicationService.paginate(parsed.data);
    if (result.isFailure) {
      return this.fail(result.getError());
    }

    const paginated = result.getValue();
    return this.ok(paginated.items, { pagination: paginated.meta });
  }

  public async create(request: NextRequest): Promise<NextResponse> {
    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      return this.badRequest("Body JSON tidak valid.");
    }

    const parsed = createPublicationSchema.safeParse(rawBody);
    if (!parsed.success) {
      return this.unprocessableEntity(
        "Validasi publikasi gagal.",
        formatPublicationZodErrors(parsed.error),
      );
    }

    const result = await this.publicationService.create(parsed.data);
    if (result.isFailure) {
      return this.fail(result.getError());
    }

    revalidateTag(PUBLICATIONS_CACHE_TAG, { expire: 0 });
    return this.created(result.getValue());
  }

  public async softDelete(id: string): Promise<NextResponse> {
    if (!id.trim()) {
      return this.badRequest("ID publikasi tidak valid.");
    }

    const result = await this.publicationService.delete(id);
    if (result.isFailure) {
      return this.fail(result.getError());
    }

    revalidateTag(PUBLICATIONS_CACHE_TAG, { expire: 0 });
    return this.ok(result.getValue());
  }

  public async restore(id: string): Promise<NextResponse> {
    if (!id.trim()) {
      return this.badRequest("ID publikasi tidak valid.");
    }

    const result = await this.publicationService.restore(id);
    if (result.isFailure) {
      return this.fail(result.getError());
    }

    revalidateTag(PUBLICATIONS_CACHE_TAG, { expire: 0 });
    return this.ok(result.getValue());
  }
}
