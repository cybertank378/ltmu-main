import { BaseUseCase } from "@/core/base/BaseUseCase";
import { Result, type ResultError } from "@/core/base/Result";
import { isOptimisticLockError } from "@/core/errors/OptimisticLockError";
import type {
  ApproveGoodsClaimInput,
  CampaignItemDTO,
  GoodsClaimDTO,
} from "@/modules/crowdfunding/domain/dto/CrowdfundingDTO";
import type { CrowdfundingRepository } from "@/modules/crowdfunding/domain/interfaces/CrowdfundingRepository";
import type { AuditLoggerPort } from "@/security/auditLogger";
import type { AuthenticatedActor } from "@/security/Permissions";
import { validateAuthorization } from "@/security/validateAuthorization";

export interface ApproveGoodsClaimCommand {
  readonly actor: AuthenticatedActor | null;
  readonly payload: ApproveGoodsClaimInput;
}

export interface ApproveGoodsClaimOutput {
  readonly claim: GoodsClaimDTO;
  readonly item: CampaignItemDTO;
}

export class ApproveGoodsClaimUseCase extends BaseUseCase<
  ApproveGoodsClaimCommand,
  ApproveGoodsClaimOutput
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
    input: ApproveGoodsClaimCommand,
  ): Promise<Result<ApproveGoodsClaimOutput, ResultError>> {
    const context = await this.repository.findClaimWithItem(
      input.payload.claimId,
    );
    if (!context) {
      return Result.fail({
        code: "NOT_FOUND",
        statusCode: 404,
        message: "Pengajuan klaim hibah tidak ditemukan.",
      });
    }

    const auth = validateAuthorization(input.actor, "campaign:approve_claim", {
      targetMasjidId: context.campaignMasjidId,
    });
    if (auth.isFailure || !input.actor) {
      return Result.fail(
        auth.isFailure
          ? auth.getError()
          : { code: "UNAUTHORIZED", statusCode: 401, message: "Unauthorized." },
      );
    }

    if (context.claim.status !== "PENDING") {
      return Result.fail({
        code: "CONFLICT",
        statusCode: 409,
        message: `Klaim tidak dapat diproses karena sudah berstatus ${context.claim.status}.`,
      });
    }

    if (input.payload.decision === "REJECT") {
      const rejected = await this.repository.rejectClaim({
        claimId: context.claim.id,
        reviewedByUserId: input.actor.userId,
      });
      await this.auditLogger.record({
        actorUserId: input.actor.userId,
        masjidId: context.campaignMasjidId,
        action: "GOODS_CLAIM_REJECTED",
        resource: "GoodsClaim",
        resourceId: rejected.id,
        ipAddress: input.actor.ipAddress,
      });
      return Result.ok({ claim: rejected, item: context.item });
    }

    if (context.claim.qtyRequested > context.item.qtyAvailable) {
      return Result.fail({
        code: "INSUFFICIENT_STOCK",
        statusCode: 409,
        message: `Stok tidak mencukupi. Diminta ${context.claim.qtyRequested}, tersedia ${context.item.qtyAvailable}.`,
      });
    }

    try {
      const approved = await this.repository.approveClaimWithOptimisticLock({
        claimId: context.claim.id,
        itemId: context.item.id,
        expectedVersion: context.item.version,
        qtyToDeduct: context.claim.qtyRequested,
        reviewedByUserId: input.actor.userId,
      });

      await this.auditLogger.record({
        actorUserId: input.actor.userId,
        masjidId: context.campaignMasjidId,
        action: "GOODS_CLAIM_APPROVED",
        resource: "GoodsClaim",
        resourceId: approved.claim.id,
        ipAddress: input.actor.ipAddress,
        metadata: {
          itemId: approved.item.id,
          qtyDeducted: context.claim.qtyRequested,
          remainingStock: approved.item.qtyAvailable,
        },
      });

      return Result.ok(approved);
    } catch (error: unknown) {
      if (isOptimisticLockError(error)) {
        return Result.fail({
          code: error.code,
          statusCode: error.statusCode,
          message: error.message,
        });
      }
      throw error;
    }
  }
}
