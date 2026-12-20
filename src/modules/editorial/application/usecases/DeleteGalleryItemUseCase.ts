import { UnauthorizedRoleError } from "@/core/errors/AuthError";
import type { RecordAuditLogUseCase } from "@/modules/audit/application/usecases/RecordAuditLogUseCase";
import type { UserRole } from "@/modules/auth/domain/entities/UserEntity";
import type { PublicationRepository } from "@/modules/editorial/domain/interfaces/EditorialInterfaces";

export interface DeleteGalleryItemInput {
  readonly id: string;
  readonly actorId: string;
  readonly actorRole: UserRole;
}

const ALLOWED_ROLES: readonly UserRole[] = ["SUPER_ADMIN", "ADMIN_LTMNU"];

export class DeleteGalleryItemUseCase {
  private readonly publicationRepository: PublicationRepository;
  private readonly recordAuditLogUseCase: RecordAuditLogUseCase;

  public constructor(
    publicationRepository: PublicationRepository,
    recordAuditLogUseCase: RecordAuditLogUseCase,
  ) {
    this.publicationRepository = publicationRepository;
    this.recordAuditLogUseCase = recordAuditLogUseCase;
  }

  public async execute(input: DeleteGalleryItemInput): Promise<void> {
    if (!ALLOWED_ROLES.includes(input.actorRole)) {
      throw new UnauthorizedRoleError(
        "Hanya SUPER_ADMIN atau EDITOR yang dapat menghapus Galeri Dokumentasi.",
      );
    }

    const before = await this.publicationRepository.findGalleryItemById(
      input.id,
    );
    if (!before) {
      return;
    }

    await this.publicationRepository.deleteGalleryItemById(input.id);

    await this.recordAuditLogUseCase.execute({
      actorId: input.actorId,
      actorRole: input.actorRole,
      entityType: "GalleryItem",
      entityId: input.id,
      action: "DELETE",
      beforeSnapshot: before as unknown as Record<string, unknown>,
      afterSnapshot: null,
    });
  }
}
