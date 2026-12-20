import { BaseUseCase } from "@/core/base/BaseUseCase";
import { Result, type ResultError } from "@/core/base/Result";
import type {
  ConfirmHandoverInput,
  GoodsClaimDTO,
} from "@/modules/crowdfunding/domain/dto/CrowdfundingDTO";
import type { CrowdfundingRepository } from "@/modules/crowdfunding/domain/interfaces/CrowdfundingRepository";
import type { AuditLoggerPort } from "@/security/auditLogger";
import type { AuthenticatedActor } from "@/security/Permissions";
import { validateAuthorization } from "@/security/validateAuthorization";

export interface ConfirmHandoverCommand {
  readonly actor: AuthenticatedActor | null;
  readonly payload: ConfirmHandoverInput;
}

export class ConfirmHandoverUseCase extends BaseUseCase<
  ConfirmHandoverCommand,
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
    input: ConfirmHandoverCommand,
  ): Promise<Result<GoodsClaimDTO, ResultError>> {
    const context = await this.repository.findClaimWithItem(
      input.payload.claimId,
    );
    if (!context) {
      return Result.fail({
        code: "NOT_FOUND",
        statusCode: 404,
        message: "Data klaim hibah tidak ditemukan.",
      });
    }

    const auth = validateAuthorization(
      input.actor,
      "campaign:confirm_handover",
      {
        targetMasjidId: context.campaignMasjidId,
      },
    );
    if (auth.isFailure || !input.actor) {
      return Result.fail(
        auth.isFailure
          ? auth.getError()
          : { code: "UNAUTHORIZED", statusCode: 401, message: "Unauthorized." },
      );
    }

    if (context.claim.status !== "APPROVED") {
      return Result.fail({
        code: "CONFLICT",
        statusCode: 409,
        message:
          "Serah terima hanya dapat dikonfirmasi untuk klaim berstatus APPROVED.",
      });
    }

    const updated = await this.repository.confirmHandoverWithPrivateDocument({
      claimId: context.claim.id,
      document: {
        storagePath: input.payload.proofStoragePath,
        fileName: input.payload.proofFileName,
        mimeType: input.payload.proofMimeType,
        ownerUserId: input.actor.userId,
        masjidId: context.campaignMasjidId,
      },
    });

    await this.auditLogger.record({
      actorUserId: input.actor.userId,
      masjidId: context.campaignMasjidId,
      action: "GOODS_CLAIM_HANDED_OVER",
      resource: "GoodsClaim",
      resourceId: updated.id,
      ipAddress: input.actor.ipAddress,
      metadata: {
        handoverDocumentId: updated.handoverDocumentId,
      },
    });

    return Result.ok(updated);
  }
}
