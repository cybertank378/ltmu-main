import { BaseUseCase } from "@/core/base/BaseUseCase";
import { Result, type ResultError } from "@/core/base/Result";
import type {
  GoodsClaimDTO,
  SubmitGoodsClaimInput,
} from "@/modules/crowdfunding/domain/dto/CrowdfundingDTO";
import type { CrowdfundingRepository } from "@/modules/crowdfunding/domain/interfaces/CrowdfundingRepository";
import type { AuditLoggerPort } from "@/security/auditLogger";
import type { AuthenticatedActor } from "@/security/Permissions";
import { validateAuthorization } from "@/security/validateAuthorization";

export interface SubmitGoodsClaimCommand {
  readonly actor: AuthenticatedActor | null;
  readonly payload: SubmitGoodsClaimInput;
}

export class SubmitGoodsClaimUseCase extends BaseUseCase<
  SubmitGoodsClaimCommand,
  GoodsClaimDTO
> {
  private readonly repository: CrowdfundingRepository;
  private readonly auditLogger: AuditLoggerPort;

  public constructor(
    repository: CrowdfundingRepository,
    auditLogger: AuditLoggerPort,
  ) {
    super();
    this.repository = repository;
    this.auditLogger = auditLogger;
  }

  public async execute(
    input: SubmitGoodsClaimCommand,
  ): Promise<Result<GoodsClaimDTO, ResultError>> {
    const auth = validateAuthorization(input.actor, "campaign:create", {
      targetMasjidId: input.payload.requesterMasjidId,
    });
    if (auth.isFailure || !input.actor) {
      return Result.fail(
        auth.isFailure
          ? auth.getError()
          : { code: "UNAUTHORIZED", statusCode: 401, message: "Unauthorized." },
      );
    }

    if (input.payload.qtyRequested <= 0) {
      return Result.fail({
        code: "VALIDATION_ERROR",
        statusCode: 422,
        message: "Jumlah klaim barang harus lebih besar dari 0.",
      });
    }

    const found = await this.repository.findItemWithCampaign(
      input.payload.campaignItemId,
    );
    if (!found) {
      return Result.fail({
        code: "NOT_FOUND",
        statusCode: 404,
        message: "Barang hibah tidak ditemukan.",
      });
    }

    if (found.campaignMasjidId === input.payload.requesterMasjidId) {
      return Result.fail({
        code: "VALIDATION_ERROR",
        statusCode: 422,
        message: "Masjid tidak dapat mengklaim barang hibah miliknya sendiri.",
      });
    }

    if (input.payload.qtyRequested > found.item.qtyAvailable) {
      return Result.fail({
        code: "INSUFFICIENT_STOCK",
        statusCode: 409,
        message: `Stok barang tidak mencukupi. Tersedia: ${found.item.qtyAvailable} ${found.item.unit}.`,
      });
    }

    const claim = await this.repository.createGoodsClaim({
      campaignItemId: input.payload.campaignItemId,
      requesterUserId: input.actor.userId,
      requesterMasjidId: input.payload.requesterMasjidId,
      qtyRequested: input.payload.qtyRequested,
      notes: input.payload.notes?.trim() ?? null,
    });

    await this.auditLogger.record({
      actorUserId: input.actor.userId,
      masjidId: input.payload.requesterMasjidId,
      action: "GOODS_CLAIM_SUBMITTED",
      resource: "GoodsClaim",
      resourceId: claim.id,
      ipAddress: input.actor.ipAddress,
      metadata: {
        campaignItemId: claim.campaignItemId,
        qtyRequested: claim.qtyRequested,
      },
    });

    return Result.ok(claim);
  }
}
