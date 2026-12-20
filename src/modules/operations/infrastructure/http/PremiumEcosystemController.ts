import type { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { BaseController } from "@/core/base/BaseController";
import type { PremiumEcosystemService } from "@/modules/operations/application/services/PremiumEcosystemService";
import { getAuthenticatedActorFromRequest } from "@/security/AuthContext";
import { isAllowedMutationOrigin } from "@/shared/lib/api/apiCsrf";

const redeemQurbanSchema = z.object({
  couponQrHash: z.string().trim().min(16),
});

const publishAssetSchema = z.object({
  qtyToOffer: z.number().int().positive().optional(),
  description: z.string().trim().max(500).optional(),
});

const bookingSchema = z.object({
  masjidId: z.string().trim().min(1),
  facilityName: z.string().trim().min(2).max(120),
  bookerName: z.string().trim().min(2).max(120),
  startTime: z.string().trim().min(1),
  endTime: z.string().trim().min(1),
  infaqAmount: z.number().nonnegative().default(0),
});

export class PremiumEcosystemController extends BaseController {
  private readonly service: PremiumEcosystemService;

  public constructor(service: PremiumEcosystemService) {
    super();
    this.service = service;
  }

  public async redeemQurbanCoupon(request: NextRequest): Promise<NextResponse> {
    if (!isAllowedMutationOrigin(request)) {
      return this.forbidden("Origin tidak diizinkan.");
    }

    const actor = await getAuthenticatedActorFromRequest(request);
    const body = await request.json().catch(() => null);
    const parsed = redeemQurbanSchema.safeParse(body);
    if (!parsed.success) {
      return this.unprocessableEntity("Kode QR tidak valid.");
    }

    const result = await this.service.redeemQurbanCoupon({
      actor,
      couponQrHash: parsed.data.couponQrHash,
    });
    if (result.isFailure) {
      return this.fail(result.getError());
    }

    return this.ok(result.getValue());
  }

  public async publishAssetToHibah(
    request: NextRequest,
    assetId: string,
  ): Promise<NextResponse> {
    if (!isAllowedMutationOrigin(request)) {
      return this.forbidden("Origin tidak diizinkan.");
    }

    const actor = await getAuthenticatedActorFromRequest(request);
    const body = (await request.json().catch(() => ({}))) ?? {};
    const parsed = publishAssetSchema.safeParse(body);
    if (!parsed.success) {
      return this.unprocessableEntity("Input hibah tidak valid.");
    }

    const result = await this.service.publishAssetToHibah({
      actor,
      assetId,
      qtyToOffer: parsed.data.qtyToOffer,
      description: parsed.data.description,
    });
    if (result.isFailure) {
      return this.fail(result.getError());
    }

    return this.created(result.getValue());
  }

  public async bookFacility(request: NextRequest): Promise<NextResponse> {
    if (!isAllowedMutationOrigin(request)) {
      return this.forbidden("Origin tidak diizinkan.");
    }

    const actor = await getAuthenticatedActorFromRequest(request);
    const body = await request.json().catch(() => null);
    const parsed = bookingSchema.safeParse(body);
    if (!parsed.success) {
      return this.unprocessableEntity("Data reservasi fasilitas tidak valid.");
    }

    const result = await this.service.bookFacility({
      actor,
      payload: parsed.data,
    });
    if (result.isFailure) {
      return this.fail(result.getError());
    }

    return this.created(result.getValue());
  }

  public async getTvSummary(request: NextRequest): Promise<NextResponse> {
    const masjidId =
      request.nextUrl.searchParams.get("masjidId")?.trim() || undefined;
    try {
      const summary = await this.service.getTvSummary(masjidId);
      return this.ok(summary);
    } catch {
      return this.internalServerError("Gagal memuat ringkasan Display TV.");
    }
  }
}
