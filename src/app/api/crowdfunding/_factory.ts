import { env } from "@/core/config/env";
import { CrowdfundingService } from "@/modules/crowdfunding/application/services/CrowdfundingService";
import { ApproveGoodsClaimUseCase } from "@/modules/crowdfunding/application/usecases/ApproveGoodsClaimUseCase";
import { ConfirmHandoverUseCase } from "@/modules/crowdfunding/application/usecases/ConfirmHandoverUseCase";
import { CreateCampaignUseCase } from "@/modules/crowdfunding/application/usecases/CreateCampaignUseCase";
import { ProcessPaymentWebhookUseCase } from "@/modules/crowdfunding/application/usecases/ProcessPaymentWebhookUseCase";
import { SubmitGoodsClaimUseCase } from "@/modules/crowdfunding/application/usecases/SubmitGoodsClaimUseCase";
import { CrowdfundingController } from "@/modules/crowdfunding/infrastructure/http/CrowdfundingController";
import { PrismaCrowdfundingRepository } from "@/modules/crowdfunding/infrastructure/repo/PrismaCrowdfundingRepository";
import { PrismaAuditLogger } from "@/security/auditLogger";

export function createCrowdfundingController(): CrowdfundingController {
  const repository = new PrismaCrowdfundingRepository();
  const auditLogger = new PrismaAuditLogger();
  const service = new CrowdfundingService({
    repository,
    createCampaignUseCase: new CreateCampaignUseCase(repository, auditLogger),
    submitClaimUseCase: new SubmitGoodsClaimUseCase(repository, auditLogger),
    approveClaimUseCase: new ApproveGoodsClaimUseCase(repository, auditLogger),
    confirmHandoverUseCase: new ConfirmHandoverUseCase(repository, auditLogger),
    processPaymentWebhookUseCase: new ProcessPaymentWebhookUseCase(
      repository,
      auditLogger,
      env.PAYMENT_WEBHOOK_SECRET,
    ),
  });

  return new CrowdfundingController(service);
}
