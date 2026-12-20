import { Result, type ResultError } from "@/core/base/Result";
import type { UpdateContentRequestDTO } from "@/modules/content/domain/dto/ContentRequestDTO";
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

export class UpdateContentUseCase {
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
    dto: UpdateContentRequestDTO,
    actor: ContentActorContext,
  ): Promise<Result<ContentResponseDTO, ResultError>> {
    const existing = await this.repository.findById(id, { sections: true });
    if (!existing) {
      return Result.fail({
        code: "NOT_FOUND",
        statusCode: 404,
        message: "Konten tidak ditemukan.",
      });
    }

    if (!this.policy.canUpdate(actor, existing.authorUserId)) {
      return Result.fail({
        code: "FORBIDDEN",
        statusCode: 403,
        message: "Anda tidak memiliki izin untuk mengubah konten ini.",
      });
    }

    if (
      dto.status &&
      dto.status !== "DRAFT" &&
      !this.policy.canPublish(actor)
    ) {
      return Result.fail({
        code: "FORBIDDEN",
        statusCode: 403,
        message: "Role AUTHOR hanya dapat menyimpan konten sebagai DRAFT.",
      });
    }

    let normalizedCode: string | undefined;
    if (dto.code) {
      try {
        normalizedCode = ContentCode.create(dto.code).value;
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
    }

    const updated = await this.repository.update(id, {
      ...dto,
      ...(normalizedCode ? { code: normalizedCode } : {}),
    });
    return Result.ok(mapContentEntityToResponseDTO(updated));
  }
}
