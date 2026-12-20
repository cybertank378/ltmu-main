import { CmsPageService } from "@/modules/cms/application/services/CmsPageService";
import { GetCmsLandingPageUseCase } from "@/modules/cms/application/usecases/GetCmsLandingPageUseCase";
import { UpsertCmsPageUseCase } from "@/modules/cms/application/usecases/UpsertCmsPageUseCase";
import { CmsPageController } from "@/modules/cms/infrastructure/http/CmsPageController";
import { PrismaCmsPageRepository } from "@/modules/cms/infrastructure/repo/PrismaCmsPageRepository";
import { PrismaAuditLogger } from "@/security/auditLogger";

export function createCmsPageController(): CmsPageController {
  const repository = new PrismaCmsPageRepository();
  const auditLogger = new PrismaAuditLogger();
  const service = new CmsPageService({
    getLandingPageUseCase: new GetCmsLandingPageUseCase(repository),
    upsertPageUseCase: new UpsertCmsPageUseCase(repository, auditLogger),
  });
  return new CmsPageController(service);
}
