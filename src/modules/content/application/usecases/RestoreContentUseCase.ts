import { Result, type ResultError } from "@/core/base/Result";
import type { ContentResponseDTO } from "@/modules/content/domain/dto/ContentResponseDTO";
import type {
  ContentActorContext,
  IContentRepository,
} from "@/modules/content/domain/interfaces/ContentInterfaces";
import { mapContentEntityToResponseDTO } from "@/modules/content/domain/mappers/ContentMapper";
import { ContentAuthorizationPolicy } from "@/modules/content/domain/policies/ContentAuthorizationPolicy";

export class RestoreContentUseCase {
  private readonly repository: IContentRepository;
  private readonly policy: ContentAuthorizationPolicy;

  public constructor(
    repository: IContentRepository,
    policy: ContentAuthorizationPolicy = new ContentAuthorizationPolicy(),
  ) {
    this.repository = repository;
    this.policy = policy;
  }

  public async execute(
    id: string,
    actor: ContentActorContext,
  ): Promise<Result<ContentResponseDTO, ResultError>> {
    if (!this.policy.canRestore(actor)) {
      return Result.fail({
        code: "FORBIDDEN",
        statusCode: 403,
        message: "Anda tidak memiliki izin untuk memulihkan konten.",
      });
    }

    const existing = await this.repository.findById(id);
    if (!existing) {
      return Result.fail({
        code: "NOT_FOUND",
        statusCode: 404,
        message: "Konten tidak ditemukan.",
      });
    }

    const restored = await this.repository.restore(id);
    return Result.ok(mapContentEntityToResponseDTO(restored));
  }
}
