import type { Result, ResultError } from "@/core/base/Result";
import type { CreateContentUseCase } from "@/modules/cms/application/usecases/CreateContentUseCase";
import type { DeleteContentUseCase } from "@/modules/cms/application/usecases/DeleteContentUseCase";
import type { GetContentByIdUseCase } from "@/modules/cms/application/usecases/GetContentByIdUseCase";
import type { PaginateContentsUseCase } from "@/modules/cms/application/usecases/PaginateContentsUseCase";
import type { RestoreContentUseCase } from "@/modules/cms/application/usecases/RestoreContentUseCase";
import type { UpdateContentUseCase } from "@/modules/cms/application/usecases/UpdateContentUseCase";
import type {
  CreateContentRequestDTO,
  UpdateContentRequestDTO,
} from "@/modules/cms/domain/dto/ContentRequestDTO";
import type {
  ContentResponseDTO,
  PaginatedContentResponseDTO,
} from "@/modules/cms/domain/dto/ContentResponseDTO";
import type { ContentActorContext } from "@/modules/cms/domain/interfaces/ContentInterfaces";
import type { ContentFilter } from "@/modules/cms/domain/types/ContentFilter";
import type { ContentInclude } from "@/modules/cms/domain/types/ContentInclude";

export class ContentService {
  private readonly paginateUseCase: PaginateContentsUseCase;
  private readonly getByIdUseCase: GetContentByIdUseCase;
  private readonly createUseCase: CreateContentUseCase;
  private readonly updateUseCase: UpdateContentUseCase;
  private readonly deleteUseCase: DeleteContentUseCase;
  private readonly restoreUseCase: RestoreContentUseCase;

  public constructor(deps: {
    readonly paginateUseCase: PaginateContentsUseCase;
    readonly getByIdUseCase: GetContentByIdUseCase;
    readonly createUseCase: CreateContentUseCase;
    readonly updateUseCase: UpdateContentUseCase;
    readonly deleteUseCase: DeleteContentUseCase;
    readonly restoreUseCase: RestoreContentUseCase;
  }) {
    this.paginateUseCase = deps.paginateUseCase;
    this.getByIdUseCase = deps.getByIdUseCase;
    this.createUseCase = deps.createUseCase;
    this.updateUseCase = deps.updateUseCase;
    this.deleteUseCase = deps.deleteUseCase;
    this.restoreUseCase = deps.restoreUseCase;
  }

  public async paginate(
    filter: ContentFilter,
    include?: ContentInclude,
  ): Promise<Result<PaginatedContentResponseDTO, ResultError>> {
    return this.paginateUseCase.execute(filter, include);
  }

  public async getById(
    id: string,
    include?: ContentInclude,
  ): Promise<Result<ContentResponseDTO, ResultError>> {
    return this.getByIdUseCase.execute(id, include);
  }

  public async create(
    dto: CreateContentRequestDTO,
    actor: ContentActorContext,
  ): Promise<Result<ContentResponseDTO, ResultError>> {
    return this.createUseCase.execute(dto, actor);
  }

  public async update(
    id: string,
    dto: UpdateContentRequestDTO,
    actor: ContentActorContext,
  ): Promise<Result<ContentResponseDTO, ResultError>> {
    return this.updateUseCase.execute(id, dto, actor);
  }

  public async delete(
    id: string,
    actor: ContentActorContext,
  ): Promise<Result<ContentResponseDTO, ResultError>> {
    return this.deleteUseCase.execute(id, actor);
  }

  public async restore(
    id: string,
    actor: ContentActorContext,
  ): Promise<Result<ContentResponseDTO, ResultError>> {
    return this.restoreUseCase.execute(id, actor);
  }
}
