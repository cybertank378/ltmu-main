import type { Result, ResultError } from "@/core/base/Result";
import type {
  ApproveGoodsClaimCommand,
  ApproveGoodsClaimOutput,
  ApproveGoodsClaimUseCase,
} from "@/modules/crowdfunding/application/usecases/ApproveGoodsClaimUseCase";
import type {
  ConfirmHandoverCommand,
  ConfirmHandoverUseCase,
} from "@/modules/crowdfunding/application/usecases/ConfirmHandoverUseCase";
import type {
  CreateCampaignCommand,
  CreateCampaignUseCase,
} from "@/modules/crowdfunding/application/usecases/CreateCampaignUseCase";
import type { ProcessPaymentWebhookUseCase } from "@/modules/crowdfunding/application/usecases/ProcessPaymentWebhookUseCase";
import type {
  SubmitGoodsClaimCommand,
  SubmitGoodsClaimUseCase,
} from "@/modules/crowdfunding/application/usecases/SubmitGoodsClaimUseCase";
import type {
  CampaignDTO,
  CampaignType,
  GoodsClaimDTO,
  PaymentWebhookInput,
  PaymentWebhookResultDTO,
} from "@/modules/crowdfunding/domain/dto/CrowdfundingDTO";
import type { CrowdfundingRepository } from "@/modules/crowdfunding/domain/interfaces/CrowdfundingRepository";

export class CrowdfundingService {
  private readonly repository: CrowdfundingRepository;
  private readonly createCampaignUseCase: CreateCampaignUseCase;
  private readonly submitClaimUseCase: SubmitGoodsClaimUseCase;
  private readonly approveClaimUseCase: ApproveGoodsClaimUseCase;
  private readonly confirmHandoverUseCase: ConfirmHandoverUseCase;
  private readonly processPaymentWebhookUseCase: ProcessPaymentWebhookUseCase;

  public constructor(deps: {
    repository: CrowdfundingRepository;
    createCampaignUseCase: CreateCampaignUseCase;
    submitClaimUseCase: SubmitGoodsClaimUseCase;
    approveClaimUseCase: ApproveGoodsClaimUseCase;
    confirmHandoverUseCase: ConfirmHandoverUseCase;
    processPaymentWebhookUseCase: ProcessPaymentWebhookUseCase;
  }) {
    this.repository = deps.repository;
    this.createCampaignUseCase = deps.createCampaignUseCase;
    this.submitClaimUseCase = deps.submitClaimUseCase;
    this.approveClaimUseCase = deps.approveClaimUseCase;
    this.confirmHandoverUseCase = deps.confirmHandoverUseCase;
    this.processPaymentWebhookUseCase = deps.processPaymentWebhookUseCase;
  }

  public listActiveCampaigns(
    type?: CampaignType,
  ): Promise<readonly CampaignDTO[]> {
    return this.repository.listActiveCampaigns(type);
  }

  public createCampaign(
    cmd: CreateCampaignCommand,
  ): Promise<Result<CampaignDTO, ResultError>> {
    return this.createCampaignUseCase.execute(cmd);
  }

  public submitClaim(
    cmd: SubmitGoodsClaimCommand,
  ): Promise<Result<GoodsClaimDTO, ResultError>> {
    return this.submitClaimUseCase.execute(cmd);
  }

  public approveClaim(
    cmd: ApproveGoodsClaimCommand,
  ): Promise<Result<ApproveGoodsClaimOutput, ResultError>> {
    return this.approveClaimUseCase.execute(cmd);
  }

  public confirmHandover(
    cmd: ConfirmHandoverCommand,
  ): Promise<Result<GoodsClaimDTO, ResultError>> {
    return this.confirmHandoverUseCase.execute(cmd);
  }

  public processPaymentWebhook(
    input: PaymentWebhookInput,
  ): Promise<Result<PaymentWebhookResultDTO, ResultError>> {
    return this.processPaymentWebhookUseCase.execute(input);
  }
}
