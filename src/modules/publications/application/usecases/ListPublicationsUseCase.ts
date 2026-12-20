import { BaseUseCase } from "@/core/base/BaseUseCase";
import {
  buildPaginationMeta,
  normalizePaginationQuery,
  type PaginatedResult,
} from "@/core/base/PaginationDTO";
import { Result, type ResultError } from "@/core/base/Result";
import type {
  ListPublicationsQuery,
  PublicationResponseDTO,
} from "@/modules/publications/domain/dto/PublicationDTO";
import type { PublicationRepository } from "@/modules/publications/domain/interfaces/PublicationRepository";
import { mapPublicationEntityToDTO } from "@/modules/publications/domain/mappers/PublicationMapper";

export class ListPublicationsUseCase extends BaseUseCase<
  ListPublicationsQuery,
  PaginatedResult<PublicationResponseDTO>
> {
  private readonly repository: PublicationRepository;

  public constructor(repository: PublicationRepository) {
    super();
    this.repository = repository;
  }

  public async execute(
    input: ListPublicationsQuery,
  ): Promise<Result<PaginatedResult<PublicationResponseDTO>, ResultError>> {
    const pagination = normalizePaginationQuery({
      page: input.page,
      limit: input.limit,
    });

    const { items, totalItems } = await this.repository.list(pagination, {
      category: input.category,
      status: input.status,
      search: input.search,
      includeDeleted: input.includeDeleted,
    });

    return Result.ok({
      items: items.map(mapPublicationEntityToDTO),
      meta: buildPaginationMeta(pagination, totalItems),
    });
  }
}
