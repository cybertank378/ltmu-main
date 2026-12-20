import { ContentService } from "@/modules/content/application/services/ContentService";
import { CreateContentUseCase } from "@/modules/content/application/usecases/CreateContentUseCase";
import { DeleteContentUseCase } from "@/modules/content/application/usecases/DeleteContentUseCase";
import { GetContentByIdUseCase } from "@/modules/content/application/usecases/GetContentByIdUseCase";
import { PaginateContentsUseCase } from "@/modules/content/application/usecases/PaginateContentsUseCase";
import { RestoreContentUseCase } from "@/modules/content/application/usecases/RestoreContentUseCase";
import { UpdateContentUseCase } from "@/modules/content/application/usecases/UpdateContentUseCase";
import { ContentAuthorizationPolicy } from "@/modules/content/domain/policies/ContentAuthorizationPolicy";
import { ContentController } from "@/modules/content/infrastructure/http/ContentController";
import { ContentRepository } from "@/modules/content/infrastructure/repo/ContentRepository";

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
