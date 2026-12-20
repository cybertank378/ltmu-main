import { Result, type ResultError } from "@/core/base/Result";
import type { PaginatedContentResponseDTO } from "@/modules/content/domain/dto/ContentResponseDTO";
import type { IContentRepository } from "@/modules/content/domain/interfaces/ContentInterfaces";
import { mapPaginatedContentToResponseDTO } from "@/modules/content/domain/mappers/ContentMapper";
import type { ContentFilter } from "@/modules/content/domain/types/ContentFilter";
import type { ContentInclude } from "@/modules/content/domain/types/ContentInclude";

export class PaginateContentsUseCase {
  private readonly repository: IContentRepository;

  public constructor(repository: IContentRepository) {
    this.repository = repository;
  }

  public async execute(
    filter: ContentFilter,
    include: ContentInclude = { sections: true },
  ): Promise<Result<PaginatedContentResponseDTO, ResultError>> {
    const paginated = await this.repository.paginate(filter, include);
    return Result.ok(mapPaginatedContentToResponseDTO(paginated));
  }
}
