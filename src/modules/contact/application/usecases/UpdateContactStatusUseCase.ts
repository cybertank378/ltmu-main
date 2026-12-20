import { UnauthorizedRoleError } from "@/core/errors/AuthError";
import type { RecordAuditLogUseCase } from "@/modules/audit/application/usecases/RecordAuditLogUseCase";
import type { UserRole } from "@/modules/auth/domain/entities/UserEntity";
import type {
  ContactInboxStatus,
  ContactRepository,
  ContactSubmissionRecord,
} from "@/modules/contact/domain/interfaces/ContactInterfaces";

export interface UpdateContactStatusInput {
  readonly id: string;
  readonly status: ContactInboxStatus;
  readonly actorId: string;
  readonly actorRole: UserRole;
}

const ALLOWED_ROLES: readonly UserRole[] = ["SUPER_ADMIN", "ADMIN_LTMNU"];

export class UpdateContactStatusUseCase {
  private readonly contactRepository: ContactRepository;
  private readonly recordAuditLogUseCase: RecordAuditLogUseCase;

  public constructor(
    contactRepository: ContactRepository,
    recordAuditLogUseCase: RecordAuditLogUseCase,
  ) {
    this.contactRepository = contactRepository;
    this.recordAuditLogUseCase = recordAuditLogUseCase;
  }

  public async execute(
    input: UpdateContactStatusInput,
  ): Promise<ContactSubmissionRecord> {
    if (!ALLOWED_ROLES.includes(input.actorRole)) {
      throw new UnauthorizedRoleError(
        "Hanya SUPER_ADMIN atau EDITOR yang dapat memperbarui status kotak masuk.",
      );
    }

    const before = await this.contactRepository.findById(input.id);
    if (!before) {
      throw new Error("Pesan kotak masuk tidak ditemukan.");
    }

    const updated = await this.contactRepository.updateStatus(
      input.id,
      input.status,
      input.status === "REPLIED" ? input.actorId : before.repliedById,
    );

    await this.recordAuditLogUseCase.execute({
      actorId: input.actorId,
      actorRole: input.actorRole,
      entityType: "ContactSubmission",
      entityId: updated.id,
      action: "UPDATE",
      beforeSnapshot: before as unknown as Record<string, unknown>,
      afterSnapshot: updated as unknown as Record<string, unknown>,
    });

    return updated;
  }
}
