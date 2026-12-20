import { UnauthorizedRoleError } from "@/core/errors/AuthError";
import type { RecordAuditLogUseCase } from "@/modules/audit/application/usecases/RecordAuditLogUseCase";
import type { UserRole } from "@/modules/auth/domain/entities/UserEntity";
import type { HeroSlideRepository } from "@/modules/hero/domain/interfaces/HeroSlideInterfaces";

export interface DeleteHeroSlideInput {
  readonly id: string;
  readonly actorId: string;
  readonly actorRole: UserRole;
}

const ALLOWED_ROLES: readonly UserRole[] = ["SUPER_ADMIN", "ADMIN_LTMNU"];

export class DeleteHeroSlideUseCase {
  private readonly heroSlideRepository: HeroSlideRepository;
  private readonly recordAuditLogUseCase: RecordAuditLogUseCase;

  public constructor(
    heroSlideRepository: HeroSlideRepository,
    recordAuditLogUseCase: RecordAuditLogUseCase,
  ) {
    this.heroSlideRepository = heroSlideRepository;
    this.recordAuditLogUseCase = recordAuditLogUseCase;
  }

  public async execute(input: DeleteHeroSlideInput): Promise<void> {
    if (!ALLOWED_ROLES.includes(input.actorRole)) {
      throw new UnauthorizedRoleError(
        "Hanya SUPER_ADMIN atau EDITOR yang dapat menghapus Hero Slide.",
      );
    }

    const before = await this.heroSlideRepository.findById(input.id);
    if (!before) {
      return;
    }

    await this.heroSlideRepository.deleteById(input.id);

    await this.recordAuditLogUseCase.execute({
      actorId: input.actorId,
      actorRole: input.actorRole,
      entityType: "HeroSlide",
      entityId: input.id,
      action: "DELETE",
      beforeSnapshot: before as unknown as Record<string, unknown>,
      afterSnapshot: null,
    });
  }
}
