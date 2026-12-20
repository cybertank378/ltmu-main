import { BaseUseCase } from "@/core/base/BaseUseCase";
import { Result, type ResultError } from "@/core/base/Result";
import type { PublicationResponseDTO } from "@/modules/publications/domain/dto/PublicationDTO";
import type { PublicationRepository } from "@/modules/publications/domain/interfaces/PublicationRepository";
import { mapPublicationEntityToDTO } from "@/modules/publications/domain/mappers/PublicationMapper";

export class GetPublicationByIdUseCase extends BaseUseCase<
  { readonly id: string; readonly includeDeleted?: boolean },
  PublicationResponseDTO
> {
  private readonly repository: PublicationRepository;

  public constructor(repository: PublicationRepository) {
    super();
    this.repository = repository;
  }

  public async execute(input: {
    readonly id: string;
    readonly includeDeleted?: boolean;
  }): Promise<Result<PublicationResponseDTO, ResultError>> {
    const found = await this.repository.findById(
      input.id,
      input.includeDeleted ?? false,
    );
    if (!found) {
      return Result.fail({
        code: "NOT_FOUND",
        statusCode: 404,
        message: "Publikasi tidak ditemukan.",
      });
    }
    return Result.ok(mapPublicationEntityToDTO(found));
  }
}
