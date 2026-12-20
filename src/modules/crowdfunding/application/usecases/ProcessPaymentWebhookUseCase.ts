import { BaseUseCase } from "@/core/base/BaseUseCase";
import { Result, type ResultError } from "@/core/base/Result";
import type {
  PaymentWebhookInput,
  PaymentWebhookResultDTO,
} from "@/modules/crowdfunding/domain/dto/CrowdfundingDTO";
import type { CrowdfundingRepository } from "@/modules/crowdfunding/domain/interfaces/CrowdfundingRepository";
import { verifyHmacSha256Signature } from "@/modules/crowdfunding/infrastructure/http/hmacWebhookVerifier";
import type { AuditLoggerPort } from "@/security/auditLogger";

export class ProcessPaymentWebhookUseCase extends BaseUseCase<
  PaymentWebhookInput,
  PaymentWebhookResultDTO
> {
  private readonly repository: CrowdfundingRepository;
  private readonly auditLogger: AuditLoggerPort;
  private readonly webhookSecret: string | undefined;

  public constructor(
    repository: CrowdfundingRepository,
    auditLogger: AuditLoggerPort,
    webhookSecret: string | undefined,
  ) {
    super();
    this.repository = repository;
    this.auditLogger = auditLogger;
    this.webhookSecret = webhookSecret;
  }

  public async execute(
    input: PaymentWebhookInput,
  ): Promise<Result<PaymentWebhookResultDTO, ResultError>> {
    const validSignature = verifyHmacSha256Signature(
      input.rawBody,
      input.signatureHeader,
      this.webhookSecret,
    );
    if (!validSignature) {
      return Result.fail({
        code: "INVALID_SIGNATURE",
        statusCode: 401,
        message: "Signature HMAC webhook pembayaran tidak valid.",
      });
    }

    const settled = await this.repository.settleDonationByPaymentRef({
      paymentRef: input.paymentRef,
      amount: input.amount,
      status: input.status,
    });

    if (settled.updated) {
      await this.auditLogger.record({
        action: "DONATION_WEBHOOK_SETTLED",
        resource: "Donation",
        resourceId: input.paymentRef,
        metadata: {
          campaignId: settled.campaignId,
          status: input.status,
          amount: input.amount,
        },
      });
    }

    return Result.ok({
      paymentRef: input.paymentRef,
      status: input.status,
      updated: settled.updated,
    });
  }
}
