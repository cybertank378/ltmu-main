import { BaseUseCase } from "@/core/base/BaseUseCase";
import { Result, type ResultError } from "@/core/base/Result";
import { verifyHmacSha256Signature } from "@/modules/crowdfunding/infrastructure/http/hmacWebhookVerifier";
import type { QrisWebhookInput } from "@/modules/finance/domain/dto/FinanceDTO";
import type { FinanceRepository } from "@/modules/finance/domain/interfaces/FinanceRepository";
import type { AuditLoggerPort } from "@/security/auditLogger";

export interface QrisWebhookResultDTO {
  readonly qrisPaymentRef: string;
  readonly recorded: boolean;
  readonly ledgerId: string;
}

export class ProcessQrisWebhookUseCase extends BaseUseCase<
  QrisWebhookInput,
  QrisWebhookResultDTO
> {
  private readonly repository: FinanceRepository;
  private readonly auditLogger: AuditLoggerPort;
  private readonly webhookSecret: string | undefined;

  public constructor(
    repository: FinanceRepository,
    auditLogger: AuditLoggerPort,
    webhookSecret: string | undefined,
  ) {
    super();
    this.repository = repository;
    this.auditLogger = auditLogger;
    this.webhookSecret = webhookSecret;
  }

  public async execute(
    input: QrisWebhookInput,
  ): Promise<Result<QrisWebhookResultDTO, ResultError>> {
    const valid = verifyHmacSha256Signature(
      input.rawBody,
      input.signatureHeader,
      this.webhookSecret,
    );
    if (!valid) {
      return Result.fail({
        code: "INVALID_SIGNATURE",
        statusCode: 401,
        message: "Signature HMAC-SHA256 QRIS Dinamis tidak valid.",
      });
    }

    const existing = await this.repository.findByQrisRef(input.qrisPaymentRef);
    if (existing) {
      return Result.ok({
        qrisPaymentRef: input.qrisPaymentRef,
        recorded: false,
        ledgerId: existing.id,
      });
    }

    const created = await this.repository.createEntry({
      masjidId: input.masjidId,
      walletType: input.walletType,
      type: "IN",
      amount: input.amount,
      category: "Infak QRIS Dinamis",
      description: input.payerName
        ? `Pembayaran QRIS dari ${input.payerName}`
        : "Pembayaran Infak QRIS Dinamis",
      proofDocId: null,
      qrisPaymentRef: input.qrisPaymentRef,
      recordedByUserId: "system:qris-webhook",
      transactionDate: new Date(),
    });

    await this.auditLogger.record({
      masjidId: input.masjidId,
      action: "QRIS_INFAK_SETTLED",
      resource: "FinanceLedger",
      resourceId: created.id,
      metadata: {
        qrisPaymentRef: input.qrisPaymentRef,
        walletType: input.walletType,
        amount: input.amount,
      },
    });

    return Result.ok({
      qrisPaymentRef: input.qrisPaymentRef,
      recorded: true,
      ledgerId: created.id,
    });
  }
}
