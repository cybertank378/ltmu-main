import { Result, type ResultError } from "@/core/base/Result";
import type { ContentResponseDTO } from "@/modules/content/domain/dto/ContentResponseDTO";
import type { IContentRepository } from "@/modules/content/domain/interfaces/ContentInterfaces";
import { mapContentEntityToResponseDTO } from "@/modules/content/domain/mappers/ContentMapper";
import type { ContentInclude } from "@/modules/content/domain/types/ContentInclude";

export class GetContentByIdUseCase {
  private readonly repository: IContentRepository;

  public constructor(repository: IContentRepository) {
    this.repository = repository;
  }

  public async execute(
    id: string,
    include: ContentInclude = { sections: true },
  ): Promise<Result<ContentResponseDTO, ResultError>> {
    const entity = await this.repository.findById(id, include);
    if (!entity) {
      return Result.fail({
        code: "NOT_FOUND",
        statusCode: 404,
        message: "Konten tidak ditemukan.",
      });
    }
    return Result.ok(mapContentEntityToResponseDTO(entity));
  }
}
