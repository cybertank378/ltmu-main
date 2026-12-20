import { createHmac } from "node:crypto";
import { BaseUseCase } from "@/core/base/BaseUseCase";
import { Result, type ResultError } from "@/core/base/Result";
import type { AuditLoggerPort } from "@/security/auditLogger";
import type { AuthenticatedActor } from "@/security/Permissions";
import { validateAuthorization } from "@/security/validateAuthorization";

export interface QurbanCouponRecord {
  readonly id: string;
  readonly masjidId: string;
  readonly participantName: string;
  readonly groupCode: string;
  readonly couponQrHash: string;
  readonly status: "REGISTERED" | "SLAUGHTERED" | "DISTRIBUTED";
  readonly redeemedAt: Date | null;
}

export interface QurbanCouponRepository {
  findByQrHash(couponQrHash: string): Promise<QurbanCouponRecord | null>;
  atomicRedeem(params: {
    readonly id: string;
    readonly masjidId: string;
    readonly redeemedById: string;
    readonly redeemedAt: Date;
  }): Promise<QurbanCouponRecord | null>;
}

export interface RedeemQurbanCouponCommand {
  readonly actor: AuthenticatedActor | null;
  readonly couponQrHash: string;
}

export interface RedeemQurbanCouponOutput {
  readonly couponId: string;
  readonly participantName: string;
  readonly groupCode: string;
  readonly status: "DISTRIBUTED";
  readonly redeemedAt: string;
}

export function generateQurbanCouponQrHash(
  masjidId: string,
  participantId: string,
  yearHijri: number,
  secret: string,
): string {
  return createHmac("sha256", secret)
    .update(`${masjidId}:${participantId}:${yearHijri}`, "utf8")
    .digest("hex");
}

export class RedeemQurbanCouponUseCase extends BaseUseCase<
  RedeemQurbanCouponCommand,
  RedeemQurbanCouponOutput
> {
  private readonly repository: QurbanCouponRepository;
  private readonly auditLogger: AuditLoggerPort;

  public constructor(
    repository: QurbanCouponRepository,
    auditLogger: AuditLoggerPort,
  ) {
    super();
    this.repository = repository;
    this.auditLogger = auditLogger;
  }

  public async execute(
    input: RedeemQurbanCouponCommand,
  ): Promise<Result<RedeemQurbanCouponOutput, ResultError>> {
    const hash = input.couponQrHash.trim();
    if (hash.length < 16) {
      return Result.fail({
        code: "VALIDATION_ERROR",
        statusCode: 422,
        message: "Kode QR kupon kurban tidak valid.",
      });
    }

    const coupon = await this.repository.findByQrHash(hash);
    if (!coupon) {
      return Result.fail({
        code: "NOT_FOUND",
        statusCode: 404,
        message: "Kupon QR kurban tidak terdaftar.",
      });
    }

    const auth = validateAuthorization(
      input.actor,
      "campaign:confirm_handover",
      {
        targetMasjidId: coupon.masjidId,
      },
    );
    if (auth.isFailure || !input.actor) {
      return Result.fail(
        auth.isFailure
          ? auth.getError()
          : { code: "UNAUTHORIZED", statusCode: 401, message: "Unauthorized." },
      );
    }

    if (coupon.redeemedAt !== null || coupon.status === "DISTRIBUTED") {
      return Result.fail({
        code: "COUPON_ALREADY_REDEEMED",
        statusCode: 409,
        message:
          "Kupon QR ini sudah pernah dipindai dan diambil dagingnya (anti-klaim ganda).",
      });
    }

    const now = new Date();
    const redeemed = await this.repository.atomicRedeem({
      id: coupon.id,
      masjidId: coupon.masjidId,
      redeemedById: input.actor.userId,
      redeemedAt: now,
    });

    if (!redeemed) {
      return Result.fail({
        code: "COUPON_ALREADY_REDEEMED",
        statusCode: 409,
        message:
          "Kupon QR baru saja diklaim oleh pemindaian serentak (anti-duplikasi atomik).",
      });
    }

    await this.auditLogger.record({
      actorUserId: input.actor.userId,
      masjidId: coupon.masjidId,
      action: "QURBAN_COUPON_REDEEMED",
      resource: "QurbanParticipant",
      resourceId: redeemed.id,
      ipAddress: input.actor.ipAddress,
      metadata: {
        groupCode: redeemed.groupCode,
      },
    });

    return Result.ok({
      couponId: redeemed.id,
      participantName: redeemed.participantName,
      groupCode: redeemed.groupCode,
      status: "DISTRIBUTED",
      redeemedAt: (redeemed.redeemedAt ?? now).toISOString(),
    });
  }
}
