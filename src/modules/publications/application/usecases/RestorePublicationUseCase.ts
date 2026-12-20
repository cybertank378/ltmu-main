import { BaseUseCase } from "@/core/base/BaseUseCase";
import { Result, type ResultError } from "@/core/base/Result";
import type { PublicationResponseDTO } from "@/modules/publications/domain/dto/PublicationDTO";
import type { PublicationRepository } from "@/modules/publications/domain/interfaces/PublicationRepository";
import { mapPublicationEntityToDTO } from "@/modules/publications/domain/mappers/PublicationMapper";

export interface RestorePublicationInput {
  readonly id: string;
}

export class RestorePublicationUseCase extends BaseUseCase<
  RestorePublicationInput,
  PublicationResponseDTO
> {
  private readonly repository: PublicationRepository;

  public constructor(repository: PublicationRepository) {
    super();
    this.repository = repository;
  }

  public async execute(
    input: RestorePublicationInput,
  ): Promise<Result<PublicationResponseDTO, ResultError>> {
    const existing = await this.repository.findById(input.id, true);
    if (!existing) {
      return Result.fail({
        code: "NOT_FOUND",
        statusCode: 404,
        message: "Publikasi tidak ditemukan.",
      });
    }

    if (!existing.isDeleted()) {
      return Result.fail({
        code: "CONFLICT",
        statusCode: 409,
        message: "Publikasi masih aktif dan tidak dalam status terhapus.",
      });
    }

    const restored = await this.repository.restore(input.id);
    if (!restored) {
      return Result.fail({
        code: "NOT_FOUND",
        statusCode: 404,
        message: "Gagal memulihkan publikasi.",
      });
    }

    return Result.ok(mapPublicationEntityToDTO(restored));
  }
}
