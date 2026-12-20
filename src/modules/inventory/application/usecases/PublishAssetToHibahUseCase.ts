import { BaseUseCase } from "@/core/base/BaseUseCase";
import { Result, type ResultError } from "@/core/base/Result";
import type { GoodsCondition } from "@/modules/crowdfunding/domain/dto/CrowdfundingDTO";
import { slugifyTitle } from "@/modules/publications/domain/entities/PublicationEntity";
import type { AuditLoggerPort } from "@/security/auditLogger";
import type { AuthenticatedActor } from "@/security/Permissions";
import { validateAuthorization } from "@/security/validateAuthorization";

export interface MasjidAssetRecord {
  readonly id: string;
  readonly masjidId: string;
  readonly assetCode: string;
  readonly name: string;
  readonly category: string;
  readonly condition: GoodsCondition;
  readonly qty: number;
  readonly unit: string;
  readonly isPublishedToHibah: boolean;
  readonly linkedCampaignId: string | null;
}

export interface AssetHibahSyncResult {
  readonly assetId: string;
  readonly campaignId: string;
  readonly campaignItemId: string;
  readonly sourceAssetId: string;
  readonly slug: string;
}

export interface AssetHibahRepository {
  findAssetById(assetId: string): Promise<MasjidAssetRecord | null>;
  publishAssetToHibahTransaction(params: {
    readonly asset: MasjidAssetRecord;
    readonly creatorUserId: string;
    readonly title: string;
    readonly slug: string;
    readonly description: string;
    readonly qtyToOffer: number;
  }): Promise<AssetHibahSyncResult>;
}

export interface PublishAssetToHibahCommand {
  readonly actor: AuthenticatedActor | null;
  readonly assetId: string;
  readonly qtyToOffer?: number;
  readonly description?: string;
}

export class PublishAssetToHibahUseCase extends BaseUseCase<
  PublishAssetToHibahCommand,
  AssetHibahSyncResult
> {
  private readonly repository: AssetHibahRepository;
  private readonly auditLogger: AuditLoggerPort;

  public constructor(
    repository: AssetHibahRepository,
    auditLogger: AuditLoggerPort,
  ) {
    super();
    this.repository = repository;
    this.auditLogger = auditLogger;
  }

  public async execute(
    input: PublishAssetToHibahCommand,
  ): Promise<Result<AssetHibahSyncResult, ResultError>> {
    const asset = await this.repository.findAssetById(input.assetId);
    if (!asset) {
      return Result.fail({
        code: "NOT_FOUND",
        statusCode: 404,
        message: "Aset masjid tidak ditemukan.",
      });
    }

    const auth = validateAuthorization(input.actor, "campaign:create", {
      targetMasjidId: asset.masjidId,
    });
    if (auth.isFailure || !input.actor) {
      return Result.fail(
        auth.isFailure
          ? auth.getError()
          : { code: "UNAUTHORIZED", statusCode: 401, message: "Unauthorized." },
      );
    }

    if (asset.isPublishedToHibah || asset.linkedCampaignId) {
      return Result.fail({
        code: "CONFLICT",
        statusCode: 409,
        message: "Aset ini sudah dipublikasikan ke Bursa Hibah Portal LTMNU.",
      });
    }

    const qtyToOffer = input.qtyToOffer ?? asset.qty;
    if (qtyToOffer <= 0 || qtyToOffer > asset.qty) {
      return Result.fail({
        code: "VALIDATION_ERROR",
        statusCode: 422,
        message: `Jumlah barang hibah harus antara 1 hingga ${asset.qty} ${asset.unit}.`,
      });
    }

    const title = `Hibah ${asset.name} (${qtyToOffer} ${asset.unit})`;
    const slug = slugifyTitle(`hibah-${asset.assetCode}-${asset.name}`);
    const description =
      input.description?.trim() ||
      `Penawaran hibah aset inventaris masjid (${asset.assetCode}) melalui Portal LTMNU Kota Tangerang.`;

    const synced = await this.repository.publishAssetToHibahTransaction({
      asset,
      creatorUserId: input.actor.userId,
      title,
      slug,
      description,
      qtyToOffer,
    });

    await this.auditLogger.record({
      actorUserId: input.actor.userId,
      masjidId: asset.masjidId,
      action: "ASSET_PUBLISHED_TO_HIBAH",
      resource: "MasjidAsset",
      resourceId: asset.id,
      ipAddress: input.actor.ipAddress,
      metadata: {
        campaignId: synced.campaignId,
        campaignItemId: synced.campaignItemId,
        sourceAssetId: synced.sourceAssetId,
      },
    });

    return Result.ok(synced);
  }
}
