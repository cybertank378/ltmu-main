import { UnauthorizedRoleError } from "@/core/errors/AuthError";
import type { RecordAuditLogUseCase } from "@/modules/audit/application/usecases/RecordAuditLogUseCase";
import type { UserRole } from "@/modules/auth/domain/entities/UserEntity";
import type {
  GalleryItemRecord,
  PublicationRepository,
  UpsertGalleryItemData,
} from "@/modules/editorial/domain/interfaces/EditorialInterfaces";

export interface UpsertGalleryItemInput {
  readonly data: Omit<UpsertGalleryItemData, "uploadedById">;
  readonly actorId: string;
  readonly actorRole: UserRole;
}

const ALLOWED_ROLES: readonly UserRole[] = ["SUPER_ADMIN", "ADMIN_LTMNU"];

export class UpsertGalleryItemUseCase {
  private readonly publicationRepository: PublicationRepository;
  private readonly recordAuditLogUseCase: RecordAuditLogUseCase;

  public constructor(
    publicationRepository: PublicationRepository,
    recordAuditLogUseCase: RecordAuditLogUseCase,
  ) {
    this.publicationRepository = publicationRepository;
    this.recordAuditLogUseCase = recordAuditLogUseCase;
  }

  public async execute(
    input: UpsertGalleryItemInput,
  ): Promise<GalleryItemRecord> {
    if (!ALLOWED_ROLES.includes(input.actorRole)) {
      throw new UnauthorizedRoleError(
        "Hanya SUPER_ADMIN atau EDITOR yang dapat mengelola Galeri Dokumentasi.",
      );
    }

    const before = input.data.id
      ? await this.publicationRepository.findGalleryItemById(input.data.id)
      : null;

    const saved = await this.publicationRepository.upsertGalleryItem({
      ...input.data,
      uploadedById: input.actorId,
    });

    await this.recordAuditLogUseCase.execute({
      actorId: input.actorId,
      actorRole: input.actorRole,
      entityType: "GalleryItem",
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
