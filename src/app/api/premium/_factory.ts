import { PrismaFinanceRepository } from "@/modules/finance/infrastructure/repo/PrismaFinanceRepository";
import { PublishAssetToHibahUseCase } from "@/modules/inventory/application/usecases/PublishAssetToHibahUseCase";
import { PremiumEcosystemService } from "@/modules/operations/application/services/PremiumEcosystemService";
import { BookFacilityUseCase } from "@/modules/operations/application/usecases/BookFacilityUseCase";
import { PremiumEcosystemController } from "@/modules/operations/infrastructure/http/PremiumEcosystemController";
import {
  createAssetHibahRepository,
  createFacilityBookingRepository,
  createQurbanRepository,
} from "@/modules/operations/infrastructure/repo/PremiumEcosystemRepository";
import { RedeemQurbanCouponUseCase } from "@/modules/qurban/application/usecases/RedeemQurbanCouponUseCase";
import { PrismaAuditLogger } from "@/security/auditLogger";

export function createPremiumEcosystemController(): PremiumEcosystemController {
  const auditLogger = new PrismaAuditLogger();
  const service = new PremiumEcosystemService({
    redeemQurbanUseCase: new RedeemQurbanCouponUseCase(
      createQurbanRepository(),
      auditLogger,
    ),
    publishAssetUseCase: new PublishAssetToHibahUseCase(
      createAssetHibahRepository(),
      auditLogger,
    ),
    bookFacilityUseCase: new BookFacilityUseCase(
      createFacilityBookingRepository(),
      auditLogger,
    ),
    financeRepository: new PrismaFinanceRepository(),
  });

  return new PremiumEcosystemController(service);
}
