import { BaseUseCase } from "@/core/base/BaseUseCase";
import { Result, type ResultError } from "@/core/base/Result";
import type { PublicationResponseDTO } from "@/modules/publications/domain/dto/PublicationDTO";
import type { PublicationRepository } from "@/modules/publications/domain/interfaces/PublicationRepository";
import { mapPublicationEntityToDTO } from "@/modules/publications/domain/mappers/PublicationMapper";

export interface SoftDeletePublicationInput {
  readonly id: string;
}

export class SoftDeletePublicationUseCase extends BaseUseCase<
  SoftDeletePublicationInput,
  PublicationResponseDTO
> {
  private readonly repository: PublicationRepository;

  public constructor(repository: PublicationRepository) {
    super();
    this.repository = repository;
  }

  public async execute(
    input: SoftDeletePublicationInput,
  ): Promise<Result<PublicationResponseDTO, ResultError>> {
    const existing = await this.repository.findById(input.id, false);
    if (!existing) {
      return Result.fail({
        code: "NOT_FOUND",
        statusCode: 404,
        message: "Publikasi tidak ditemukan atau sudah dihapus.",
      });
    }

    const deleted = await this.repository.softDelete(input.id, new Date());
    if (!deleted) {
      return Result.fail({
        code: "NOT_FOUND",
        statusCode: 404,
        message: "Gagal menghapus publikasi.",
      });
    }

    return Result.ok(mapPublicationEntityToDTO(deleted));
  }
}
