import type { Result, ResultError } from "@/core/base/Result";
import type { CreateContentUseCase } from "@/modules/content/application/usecases/CreateContentUseCase";
import type { DeleteContentUseCase } from "@/modules/content/application/usecases/DeleteContentUseCase";
import type { GetContentByIdUseCase } from "@/modules/content/application/usecases/GetContentByIdUseCase";
import type { PaginateContentsUseCase } from "@/modules/content/application/usecases/PaginateContentsUseCase";
import type { RestoreContentUseCase } from "@/modules/content/application/usecases/RestoreContentUseCase";
import type { UpdateContentUseCase } from "@/modules/content/application/usecases/UpdateContentUseCase";
import type {
  CreateContentRequestDTO,
  UpdateContentRequestDTO,
} from "@/modules/content/domain/dto/ContentRequestDTO";
import type {
  ContentResponseDTO,
  PaginatedContentResponseDTO,
} from "@/modules/content/domain/dto/ContentResponseDTO";
import type { ContentActorContext } from "@/modules/content/domain/interfaces/ContentInterfaces";
import type { ContentFilter } from "@/modules/content/domain/types/ContentFilter";
import type { ContentInclude } from "@/modules/content/domain/types/ContentInclude";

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
