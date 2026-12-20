import { BaseUseCase } from "@/core/base/BaseUseCase";
import { Result, type ResultError } from "@/core/base/Result";
import type {
  CampaignDTO,
  CreateCampaignInput,
} from "@/modules/crowdfunding/domain/dto/CrowdfundingDTO";
import type { CrowdfundingRepository } from "@/modules/crowdfunding/domain/interfaces/CrowdfundingRepository";
import { slugifyTitle } from "@/modules/publications/domain/entities/PublicationEntity";
import type { AuditLoggerPort } from "@/security/auditLogger";
import type { AuthenticatedActor } from "@/security/Permissions";
import { validateAuthorization } from "@/security/validateAuthorization";

export interface CreateCampaignCommand {
  readonly actor: AuthenticatedActor | null;
  readonly payload: CreateCampaignInput;
}

export class CreateCampaignUseCase extends BaseUseCase<
  CreateCampaignCommand,
  CampaignDTO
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
    input: CreateCampaignCommand,
  ): Promise<Result<CampaignDTO, ResultError>> {
    const auth = validateAuthorization(input.actor, "campaign:create", {
      targetMasjidId: input.payload.masjidId,
    });
    if (auth.isFailure || !input.actor) {
      return Result.fail(
        auth.isFailure
          ? auth.getError()
          : { code: "UNAUTHORIZED", statusCode: 401, message: "Unauthorized." },
      );
    }

    if (
      input.payload.type === "GOODS_OFFER" &&
      (!input.payload.items || input.payload.items.length === 0)
    ) {
      return Result.fail({
        code: "VALIDATION_ERROR",
        statusCode: 422,
        message: "Penawaran hibah barang wajib menyertakan minimal 1 item.",
      });
    }

    const slug = slugifyTitle(
      input.payload.slug?.trim() || input.payload.title,
    );
    const existing = await this.repository.findCampaignBySlug(slug);
    if (existing) {
      return Result.fail({
        code: "CONFLICT",
        statusCode: 409,
        message: `Campaign dengan slug "${slug}" sudah terdaftar.`,
      });
    }

    const created = await this.repository.createCampaign({
      ...input.payload,
      slug,
      creatorUserId: input.actor.userId,
    });

    await this.auditLogger.record({
      actorUserId: input.actor.userId,
      masjidId: created.masjidId,
      action: "CAMPAIGN_CREATED",
      resource: "Campaign",
      resourceId: created.id,
      ipAddress: input.actor.ipAddress,
      metadata: {
        type: created.type,
        title: created.title,
        itemCount: created.items.length,
      },
    });

    return Result.ok(created);
  }
}
