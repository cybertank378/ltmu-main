import { ContentService } from "@/modules/cms/application/services/ContentService";
import { CreateContentUseCase } from "@/modules/cms/application/usecases/CreateContentUseCase";
import { DeleteContentUseCase } from "@/modules/cms/application/usecases/DeleteContentUseCase";
import { GetContentByIdUseCase } from "@/modules/cms/application/usecases/GetContentByIdUseCase";
import { PaginateContentsUseCase } from "@/modules/cms/application/usecases/PaginateContentsUseCase";
import { RestoreContentUseCase } from "@/modules/cms/application/usecases/RestoreContentUseCase";
import { UpdateContentUseCase } from "@/modules/cms/application/usecases/UpdateContentUseCase";
import { ContentAuthorizationPolicy } from "@/modules/cms/domain/policies/ContentAuthorizationPolicy";
import { ContentController } from "@/modules/cms/infrastructure/http/ContentController";
import { ContentRepository } from "@/modules/cms/infrastructure/repo/ContentRepository";

export function createContentController(): ContentController {
  const repository = new ContentRepository();
  const policy = new ContentAuthorizationPolicy();

  const service = new ContentService({
    paginateUseCase: new PaginateContentsUseCase(repository),
    getByIdUseCase: new GetContentByIdUseCase(repository),
    createUseCase: new CreateContentUseCase(repository, policy),
    updateUseCase: new UpdateContentUseCase(repository, policy),
    deleteUseCase: new DeleteContentUseCase(repository, policy),
    restoreUseCase: new RestoreContentUseCase(repository, policy),
  });

  return new ContentController(service);
}
