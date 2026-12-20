import { UnauthorizedRoleError } from "@/core/errors/AuthError";
import type { RecordAuditLogUseCase } from "@/modules/audit/application/usecases/RecordAuditLogUseCase";
import type { UserRole } from "@/modules/auth/domain/entities/UserEntity";
import type {
  HeroSlideRecord,
  HeroSlideRepository,
  UpsertHeroSlideData,
} from "@/modules/hero/domain/interfaces/HeroSlideInterfaces";

export interface UpsertHeroSlideInput {
  readonly data: UpsertHeroSlideData;
  readonly actorId: string;
  readonly actorRole: UserRole;
}

const ALLOWED_ROLES: readonly UserRole[] = ["SUPER_ADMIN", "ADMIN_LTMNU"];

export class UpsertHeroSlideUseCase {
  private readonly heroSlideRepository: HeroSlideRepository;
  private readonly recordAuditLogUseCase: RecordAuditLogUseCase;

  public constructor(
    heroSlideRepository: HeroSlideRepository,
    recordAuditLogUseCase: RecordAuditLogUseCase,
  ) {
    this.heroSlideRepository = heroSlideRepository;
    this.recordAuditLogUseCase = recordAuditLogUseCase;
  }

  public async execute(input: UpsertHeroSlideInput): Promise<HeroSlideRecord> {
    if (!ALLOWED_ROLES.includes(input.actorRole)) {
      throw new UnauthorizedRoleError(
        "Hanya SUPER_ADMIN atau EDITOR yang dapat mengelola Hero Slider.",
      );
    }

    const before = input.data.id
      ? await this.heroSlideRepository.findById(input.data.id)
      : null;

    const saved = await this.heroSlideRepository.upsert(input.data);

    await this.recordAuditLogUseCase.execute({
      actorId: input.actorId,
      actorRole: input.actorRole,
      entityType: "HeroSlide",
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
