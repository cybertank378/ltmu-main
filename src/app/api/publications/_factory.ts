import { PublicationService } from "@/modules/publications/application/services/PublicationService";
import { CreatePublicationUseCase } from "@/modules/publications/application/usecases/CreatePublicationUseCase";
import { ListPublicationsUseCase } from "@/modules/publications/application/usecases/ListPublicationsUseCase";
import { RestorePublicationUseCase } from "@/modules/publications/application/usecases/RestorePublicationUseCase";
import { SoftDeletePublicationUseCase } from "@/modules/publications/application/usecases/SoftDeletePublicationUseCase";
import { PublicationController } from "@/modules/publications/infrastructure/http/PublicationController";
import { PrismaPublicationRepository } from "@/modules/publications/infrastructure/repo/PrismaPublicationRepository";

export function createPublicationController(): PublicationController {
  const repository = new PrismaPublicationRepository();
  const service = new PublicationService({
    createUseCase: new CreatePublicationUseCase(repository),
    listUseCase: new ListPublicationsUseCase(repository),
    deleteUseCase: new SoftDeletePublicationUseCase(repository),
    restoreUseCase: new RestorePublicationUseCase(repository),
  });
  return new PublicationController(service);
}
