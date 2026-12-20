import { UnauthorizedRoleError } from "@/core/errors/AuthError";
import type { RecordAuditLogUseCase } from "@/modules/audit/application/usecases/RecordAuditLogUseCase";
import type { UserRole } from "@/modules/auth/domain/entities/UserEntity";
import type {
  PriorityProgramRecord,
  PriorityProgramRepository,
  PriorityProgramStatus,
} from "@/modules/program/domain/interfaces/PriorityProgramInterfaces";

export class ProgramValidationError extends Error {
  public constructor(message: string) {
    super(message);
    this.name = "ProgramValidationError";
  }
}

export interface UpsertPriorityProgramInput {
  readonly id?: string;
  readonly title: string;
  readonly slug?: string;
  readonly summary: string;
  readonly descriptionJson?: unknown;
  readonly status: PriorityProgramStatus;
  readonly progressPercent: number;
  readonly targetDistrict: string;
  readonly coverImageUrl?: string | null;
  readonly coverImageAlt?: string | null;
  readonly sortOrder: number;
  readonly isPublished: boolean;
  readonly actorId: string;
  readonly actorRole: UserRole;
}

const ALLOWED_ROLES: readonly UserRole[] = ["SUPER_ADMIN", "ADMIN_LTMNU"];

export function slugifyProgramTitle(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export class UpsertPriorityProgramUseCase {
  private readonly programRepository: PriorityProgramRepository;
  private readonly recordAuditLogUseCase: RecordAuditLogUseCase;

  public constructor(
    programRepository: PriorityProgramRepository,
    recordAuditLogUseCase: RecordAuditLogUseCase,
  ) {
    this.programRepository = programRepository;
    this.recordAuditLogUseCase = recordAuditLogUseCase;
  }

  public async execute(
    input: UpsertPriorityProgramInput,
  ): Promise<PriorityProgramRecord> {
    if (!ALLOWED_ROLES.includes(input.actorRole)) {
      throw new UnauthorizedRoleError(
        "Hanya SUPER_ADMIN atau EDITOR yang dapat mengelola Program Prioritas.",
      );
    }

    if (
      !Number.isFinite(input.progressPercent) ||
      input.progressPercent < 0 ||
      input.progressPercent > 100
    ) {
      throw new ProgramValidationError(
        "Persentase progres program harus berada di antara 0 hingga 100.",
      );
    }

    const baseSlug = slugifyProgramTitle(input.slug || input.title);
    if (!baseSlug) {
      throw new ProgramValidationError(
        "Judul program tidak dapat dibuat slug.",
      );
    }

    const before = input.id
      ? await this.programRepository.findById(input.id)
      : null;

    let resolvedSlug = baseSlug;
    const existingBySlug =
      await this.programRepository.findBySlug(resolvedSlug);
    if (existingBySlug && existingBySlug.id !== input.id) {
      resolvedSlug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;
    }

    const saved = await this.programRepository.upsert({
      id: input.id,
      title: input.title.trim(),
      slug: resolvedSlug,
      summary: input.summary.trim(),
      descriptionJson: input.descriptionJson,
      status: input.status,
      progressPercent: Math.round(input.progressPercent),
      targetDistrict: input.targetDistrict.trim(),
      coverImageUrl: input.coverImageUrl ?? null,
      coverImageAlt: input.coverImageAlt ?? null,
      sortOrder: input.sortOrder,
      isPublished: input.isPublished,
    });

    await this.recordAuditLogUseCase.execute({
      actorId: input.actorId,
      actorRole: input.actorRole,
      entityType: "PriorityProgram",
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
