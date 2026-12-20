import { env } from "@/core/config/env";
import { FinanceService } from "@/modules/finance/application/services/FinanceService";
import { GenerateWeeklyReportUseCase } from "@/modules/finance/application/usecases/GenerateWeeklyReportUseCase";
import { GetWalletBalanceUseCase } from "@/modules/finance/application/usecases/GetWalletBalanceUseCase";
import { ProcessQrisWebhookUseCase } from "@/modules/finance/application/usecases/ProcessQrisWebhookUseCase";
import { RecordTransactionUseCase } from "@/modules/finance/application/usecases/RecordTransactionUseCase";
import { FinanceController } from "@/modules/finance/infrastructure/http/FinanceController";
import { PrismaFinanceRepository } from "@/modules/finance/infrastructure/repo/PrismaFinanceRepository";
import { PrismaAuditLogger } from "@/security/auditLogger";

export function createFinanceController(): FinanceController {
  const repository = new PrismaFinanceRepository();
  const auditLogger = new PrismaAuditLogger();
  const service = new FinanceService({
    recordUseCase: new RecordTransactionUseCase(repository, auditLogger),
    balanceUseCase: new GetWalletBalanceUseCase(repository),
    reportUseCase: new GenerateWeeklyReportUseCase(repository, auditLogger),
    qrisWebhookUseCase: new ProcessQrisWebhookUseCase(
      repository,
      auditLogger,
      env.PAYMENT_WEBHOOK_SECRET,
    ),
  });

  return new FinanceController(service);
}
