import type { PaginatedResult } from "@/core/base/PaginationDTO";
import type { Result, ResultError } from "@/core/base/Result";
import type { CreatePublicationUseCase } from "@/modules/publications/application/usecases/CreatePublicationUseCase";
import type { ListPublicationsUseCase } from "@/modules/publications/application/usecases/ListPublicationsUseCase";
import type { RestorePublicationUseCase } from "@/modules/publications/application/usecases/RestorePublicationUseCase";
import type { SoftDeletePublicationUseCase } from "@/modules/publications/application/usecases/SoftDeletePublicationUseCase";
import type {
  CreatePublicationInput,
  ListPublicationsQuery,
  PublicationResponseDTO,
} from "@/modules/publications/domain/dto/PublicationDTO";

export class PublicationService {
  private readonly createUseCase: CreatePublicationUseCase;
  private readonly listUseCase: ListPublicationsUseCase;
  private readonly deleteUseCase: SoftDeletePublicationUseCase;
  private readonly restoreUseCase: RestorePublicationUseCase;

  public constructor(deps: {
    createUseCase: CreatePublicationUseCase;
    listUseCase: ListPublicationsUseCase;
    deleteUseCase: SoftDeletePublicationUseCase;
    restoreUseCase: RestorePublicationUseCase;
  }) {
    this.createUseCase = deps.createUseCase;
    this.listUseCase = deps.listUseCase;
    this.deleteUseCase = deps.deleteUseCase;
    this.restoreUseCase = deps.restoreUseCase;
  }

  public create(
    input: CreatePublicationInput,
  ): Promise<Result<PublicationResponseDTO, ResultError>> {
    return this.createUseCase.execute(input);
  }

  public paginate(
    query: ListPublicationsQuery,
  ): Promise<Result<PaginatedResult<PublicationResponseDTO>, ResultError>> {
    return this.listUseCase.execute(query);
  }

  public delete(
    id: string,
  ): Promise<Result<PublicationResponseDTO, ResultError>> {
    return this.deleteUseCase.execute({ id });
  }

  public restore(
    id: string,
  ): Promise<Result<PublicationResponseDTO, ResultError>> {
    return this.restoreUseCase.execute({ id });
  }
}
