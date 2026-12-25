import { BaseUseCase } from "@/core/base/BaseUseCase";
import { Result, type ResultError } from "@/core/base/Result";
import { slugifyTitle } from "@/core/utils/slug";
import type {
  CreatePublicationInput,
  PublicationResponseDTO,
  PublicationStatus,
} from "@/modules/publications/domain/dto/PublicationDTO";
import { sanitizeHtmlContent } from "@/modules/publications/domain/entities/PublicationEntity";
import type { PublicationRepository } from "@/modules/publications/domain/interfaces/PublicationRepository";
import { mapPublicationEntityToDTO } from "@/modules/publications/domain/mappers/PublicationMapper";

export class CreatePublicationUseCase extends BaseUseCase<
  CreatePublicationInput,
  PublicationResponseDTO
> {
  private readonly repository: PublicationRepository;

  public constructor(repository: PublicationRepository) {
    super();
    this.repository = repository;
  }

  public async execute(
    input: CreatePublicationInput,
  ): Promise<Result<PublicationResponseDTO, ResultError>> {
    const trimmedTitle = input.title.trim();
    if (trimmedTitle.length < 5) {
      return Result.fail({
        code: "VALIDATION_ERROR",
        statusCode: 422,
        message: "Judul publikasi minimal 5 karakter.",
      });
    }

    const slug = slugifyTitle(input.slug?.trim() || trimmedTitle);
    if (slug.length < 3) {
      return Result.fail({
        code: "VALIDATION_ERROR",
        statusCode: 422,
        message: "Slug publikasi tidak valid.",
      });
    }

    const existing = await this.repository.findBySlug(slug);
    if (existing) {
      return Result.fail({
        code: "CONFLICT",
        statusCode: 409,
        message: `Publikasi dengan slug "${slug}" sudah terdaftar.`,
      });
    }

    const status: PublicationStatus = input.status ?? "DRAFT";
    const publishedAt = status === "PUBLISHED" ? new Date() : null;

    const created = await this.repository.create({
      title: trimmedTitle,
      slug,
      excerpt: input.excerpt.trim(),
      content: sanitizeHtmlContent(input.content.trim()),
      category: input.category.trim(),
      coverImage: input.coverImage ?? null,
      status,
      authorUserId: input.authorUserId,
      publishedAt,
    });

    return Result.ok(mapPublicationEntityToDTO(created));
  }
}
