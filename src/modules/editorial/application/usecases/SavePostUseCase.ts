import { UnauthorizedRoleError } from "@/core/errors/AuthError";
import type { RecordAuditLogUseCase } from "@/modules/audit/application/usecases/RecordAuditLogUseCase";
import type { UserRole } from "@/modules/auth/domain/entities/UserEntity";
import type {
  PostRecord,
  PublicationPostStatus,
  PublicationPostType,
  PublicationRepository,
} from "@/modules/editorial/domain/interfaces/EditorialInterfaces";
import { slugifyProgramTitle } from "@/modules/program/application/usecases/UpsertPriorityProgramUseCase";

export interface SavePostInput {
  readonly id?: string;
  readonly type: PublicationPostType;
  readonly title: string;
  readonly slug?: string;
  readonly excerpt: string;
  readonly contentJson: unknown;
  readonly coverImageUrl?: string | null;
  readonly coverImageAlt?: string | null;
  readonly status: PublicationPostStatus;
  readonly publishedAt?: Date | null;
  readonly metaTitle?: string | null;
  readonly metaDescription?: string | null;
  readonly ogImageUrl?: string | null;
  readonly canonicalUrl?: string | null;
  readonly actorId: string;
  readonly actorRole: UserRole;
}

const ALLOWED_ROLES: readonly UserRole[] = ["SUPER_ADMIN", "EDITOR", "AUTHOR"];

export class SavePostUseCase {
  private readonly publicationRepository: PublicationRepository;
  private readonly recordAuditLogUseCase: RecordAuditLogUseCase;

  public constructor(
    publicationRepository: PublicationRepository,
    recordAuditLogUseCase: RecordAuditLogUseCase,
  ) {
    this.publicationRepository = publicationRepository;
    this.recordAuditLogUseCase = recordAuditLogUseCase;
  }

  public async execute(input: SavePostInput): Promise<PostRecord> {
    if (!ALLOWED_ROLES.includes(input.actorRole)) {
      throw new UnauthorizedRoleError(
        "Role Anda tidak memiliki izin untuk menulis atau mengelola publikasi.",
      );
    }

    const before = input.id
      ? await this.publicationRepository.findPostById(input.id)
      : null;

    if (input.actorRole === "AUTHOR") {
      if (before && before.authorId !== input.actorId) {
        throw new UnauthorizedRoleError(
          "AUTHOR hanya dapat mengubah artikel miliknya sendiri.",
        );
      }
      if (input.status !== "DRAFT") {
        throw new UnauthorizedRoleError(
          "AUTHOR hanya dapat menyimpan artikel dalam status DRAFT.",
        );
      }
    }

    const baseSlug = slugifyProgramTitle(input.slug || input.title);
    let resolvedSlug = baseSlug || `publikasi-${Date.now().toString(36)}`;
    const existingBySlug =
      await this.publicationRepository.findPostBySlug(resolvedSlug);
    if (existingBySlug && existingBySlug.id !== input.id) {
      resolvedSlug = `${resolvedSlug}-${Date.now().toString(36).slice(-4)}`;
    }

    const publishedAt =
      input.publishedAt !== undefined
        ? input.publishedAt
        : input.status === "PUBLISHED"
          ? (before?.publishedAt ?? new Date())
          : (before?.publishedAt ?? null);

    const saved = await this.publicationRepository.upsertPost({
      id: input.id,
      type: input.type,
      title: input.title.trim(),
      slug: resolvedSlug,
      excerpt: input.excerpt.trim(),
      contentJson: input.contentJson,
      coverImageUrl: input.coverImageUrl ?? null,
      coverImageAlt: input.coverImageAlt ?? null,
      status: input.status,
      publishedAt,
      authorId: before?.authorId ?? input.actorId,
      metaTitle: input.metaTitle ?? null,
      metaDescription: input.metaDescription ?? null,
      ogImageUrl: input.ogImageUrl ?? null,
      canonicalUrl: input.canonicalUrl ?? null,
    });

    await this.recordAuditLogUseCase.execute({
      actorId: input.actorId,
      actorRole: input.actorRole,
      entityType: "Post",
      entityId: saved.id,
      action: before ? "UPDATE" : "CREATE",
      beforeSnapshot: before
        ? (before as unknown as Record<string, unknown>)
        : null,
      afterSnapshot: saved as unknown as Record<string, unknown>,
    });

    return saved;
  }
}
