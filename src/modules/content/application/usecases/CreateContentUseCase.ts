import { Result, type ResultError } from "@/core/base/Result";
import type { CreateContentRequestDTO } from "@/modules/content/domain/dto/ContentRequestDTO";
import type { ContentResponseDTO } from "@/modules/content/domain/dto/ContentResponseDTO";
import type {
  ContentActorContext,
  IContentRepository,
} from "@/modules/content/domain/interfaces/ContentInterfaces";
import { mapContentEntityToResponseDTO } from "@/modules/content/domain/mappers/ContentMapper";
import { ContentAuthorizationPolicy } from "@/modules/content/domain/policies/ContentAuthorizationPolicy";
import {
  ContentCode,
  InvalidContentCodeError,
} from "@/modules/content/domain/value-objects/ContentCode";

export class CreateContentUseCase {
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
    dto: CreateContentRequestDTO,
    actor: ContentActorContext,
  ): Promise<Result<ContentResponseDTO, ResultError>> {
    if (!this.policy.canCreate(actor)) {
      return Result.fail({
        code: "FORBIDDEN",
        statusCode: 403,
        message: "Anda tidak memiliki izin untuk membuat konten baru.",
      });
    }

    if (dto.status !== "DRAFT" && !this.policy.canPublish(actor)) {
      return Result.fail({
        code: "FORBIDDEN",
        statusCode: 403,
        message: "Role AUTHOR hanya dapat menyimpan konten dalam status DRAFT.",
      });
    }

    let validCode: ContentCode;
    try {
      validCode = ContentCode.create(dto.code);
    } catch (error: unknown) {
      return Result.fail({
        code: "VALIDATION_ERROR",
        statusCode: 422,
        message:
          error instanceof InvalidContentCodeError
            ? error.message
            : "Kode konten tidak valid.",
      });
    }

    const existing = await this.repository.findByCodeAndLocale(
      validCode.value,
      dto.locale,
    );
    if (existing) {
      return Result.fail({
        code: "CONFLICT",
        statusCode: 409,
        message: `Konten dengan kode "${validCode.value}" (${dto.locale}) sudah ada.`,
      });
    }

    const created = await this.repository.create(
      { ...dto, code: validCode.value },
      actor.userId,
    );
    return Result.ok(mapContentEntityToResponseDTO(created));
  }
}
