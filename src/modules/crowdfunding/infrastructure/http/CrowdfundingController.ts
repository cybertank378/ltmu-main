import { revalidatePath, revalidateTag } from "next/cache";
import type { NextRequest, NextResponse } from "next/server";
import { BaseController } from "@/core/base/BaseController";
import { CACHE_TAGS } from "@/core/constants/cache-tags";
import type { CrowdfundingService } from "@/modules/crowdfunding/application/services/CrowdfundingService";
import {
  approveGoodsClaimSchema,
  campaignTypeSchema,
  confirmHandoverSchema,
  createCampaignSchema,
  paymentWebhookPayloadSchema,
  submitGoodsClaimSchema,
} from "@/modules/crowdfunding/infrastructure/validators/crowdfundingValidators";
import { getAuthenticatedActorFromRequest } from "@/security/AuthContext";
import { isAllowedMutationOrigin } from "@/shared/lib/api/apiCsrf";

export class CrowdfundingController extends BaseController {
  private readonly service: CrowdfundingService;

  public constructor(service: CrowdfundingService) {
    super();
    this.service = service;
  }

  public async listCampaigns(request: NextRequest): Promise<NextResponse> {
    const rawType = request.nextUrl.searchParams.get("type") ?? undefined;
    let parsedType: "MONEY" | "GOODS_OFFER" | "GOODS_REQUEST" | undefined;
    if (rawType) {
      const checked = campaignTypeSchema.safeParse(rawType);
      if (!checked.success) {
        return this.unprocessableEntity("Parameter tipe campaign tidak valid.");
      }
      parsedType = checked.data;
    }

    const campaigns = await this.service.listActiveCampaigns(parsedType);
    return this.ok(campaigns);
  }

  public async createCampaign(request: NextRequest): Promise<NextResponse> {
    if (!isAllowedMutationOrigin(request)) {
      return this.forbidden("Origin permintaan tidak diizinkan.");
    }

    const actor = await getAuthenticatedActorFromRequest(request);
    const body = await request.json().catch(() => null);
    const parsed = createCampaignSchema.safeParse(body);
    if (!parsed.success) {
      return this.unprocessableEntity("Validasi campaign gagal.");
    }

    const result = await this.service.createCampaign({
      actor,
      payload: parsed.data,
    });
    if (result.isFailure) {
      return this.fail(result.getError());
    }

    revalidateTag(CACHE_TAGS.CROWDFUNDING_CAMPAIGNS, { expire: 0 });
    revalidatePath("/dashboard/crowdfunding");
    revalidatePath("/program/crowdfunding");
    revalidatePath("/");
    return this.created(result.getValue());
  }

  public async submitClaim(request: NextRequest): Promise<NextResponse> {
    if (!isAllowedMutationOrigin(request)) {
      return this.forbidden("Origin permintaan tidak diizinkan.");
    }

    const actor = await getAuthenticatedActorFromRequest(request);
    const body = await request.json().catch(() => null);
    const parsed = submitGoodsClaimSchema.safeParse(body);
    if (!parsed.success) {
      return this.unprocessableEntity("Validasi pengajuan klaim gagal.");
    }

    const result = await this.service.submitClaim({
      actor,
      payload: parsed.data,
    });
    if (result.isFailure) {
      return this.fail(result.getError());
    }

    return this.created(result.getValue());
  }

  public async approveClaim(
    request: NextRequest,
    claimId: string,
  ): Promise<NextResponse> {
    if (!isAllowedMutationOrigin(request)) {
      return this.forbidden("Origin permintaan tidak diizinkan.");
    }

    const actor = await getAuthenticatedActorFromRequest(request);
    const body = await request.json().catch(() => null);
    const parsed = approveGoodsClaimSchema.safeParse(body);
    if (!parsed.success) {
      return this.unprocessableEntity("Validasi persetujuan klaim gagal.");
    }

    const result = await this.service.approveClaim({
      actor,
      payload: { claimId, decision: parsed.data.decision },
    });
    if (result.isFailure) {
      return this.fail(result.getError());
    }

    return this.ok(result.getValue());
  }

  public async confirmHandover(
    request: NextRequest,
    claimId: string,
  ): Promise<NextResponse> {
    if (!isAllowedMutationOrigin(request)) {
      return this.forbidden("Origin permintaan tidak diizinkan.");
    }

    const actor = await getAuthenticatedActorFromRequest(request);
    const body = await request.json().catch(() => null);
    const parsed = confirmHandoverSchema.safeParse(body);
    if (!parsed.success) {
      return this.unprocessableEntity(
        "Validasi berita acara serah terima gagal.",
      );
    }

    const result = await this.service.confirmHandover({
      actor,
      payload: { claimId, ...parsed.data },
    });
    if (result.isFailure) {
      return this.fail(result.getError());
    }

    return this.ok(result.getValue());
  }

  public async handlePaymentWebhook(
    request: NextRequest,
  ): Promise<NextResponse> {
    const rawBody = await request.text();
    const signatureHeader =
      request.headers.get("x-webhook-signature") ??
      request.headers.get("x-signature-256");

    let jsonPayload: unknown;
    try {
      jsonPayload = JSON.parse(rawBody);
    } catch {
      return this.badRequest("Payload webhook bukan JSON yang valid.");
    }

    const parsed = paymentWebhookPayloadSchema.safeParse(jsonPayload);
    if (!parsed.success) {
      return this.unprocessableEntity("Struktur payload webhook tidak valid.");
    }

    const result = await this.service.processPaymentWebhook({
      rawBody,
      signatureHeader,
      ...parsed.data,
    });
    if (result.isFailure) {
      return this.fail(result.getError());
    }

    return this.ok(result.getValue());
  }
}
