import { BaseUseCase } from "@/core/base/BaseUseCase";
import { Result, type ResultError } from "@/core/base/Result";
import type {
  CmsPageResponseDTO,
  UpsertCmsPageInput,
} from "@/modules/cms/domain/dto/CmsPageDTO";
import type { CmsPageRepositoryPort } from "@/modules/cms/domain/interfaces/CmsPageRepository";
import {
  type CmsActor,
  CmsAuthorizationPolicy,
} from "@/modules/cms/domain/policies/CmsAuthorizationPolicy";
import type { AuditLoggerPort } from "@/security/auditLogger";

export interface UpsertCmsPageCommand {
  readonly actor: CmsActor | null;
  readonly payload: UpsertCmsPageInput;
}

const VALID_SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export class UpsertCmsPageUseCase extends BaseUseCase<
  UpsertCmsPageCommand,
  CmsPageResponseDTO
> {
  private readonly repository: CmsPageRepositoryPort;
  private readonly auditLogger: AuditLoggerPort;
  private readonly policy = new CmsAuthorizationPolicy();

  public constructor(
    repository: CmsPageRepositoryPort,
    auditLogger: AuditLoggerPort,
  ) {
    super();
    this.repository = repository;
    this.auditLogger = auditLogger;
  }

  public async execute(
    input: UpsertCmsPageCommand,
  ): Promise<Result<CmsPageResponseDTO, ResultError>> {
    const requiredPermission =
      input.payload.status === "PUBLISHED" ||
      input.payload.status === "SCHEDULED"
        ? "cms:page:publish"
        : "cms:page:write";

    const auth = this.policy.authorize(input.actor, requiredPermission);
    if (auth.isFailure || !input.actor) {
      return Result.fail(
        auth.isFailure
          ? auth.getError()
          : { code: "UNAUTHORIZED", statusCode: 401, message: "Unauthorized." },
      );
    }

    const normalizedSlug = input.payload.slug.trim().toLowerCase();
    if (!VALID_SLUG_REGEX.test(normalizedSlug)) {
      return Result.fail({
        code: "VALIDATION_ERROR",
        statusCode: 422,
        message: "Slug halaman CMS tidak valid.",
      });
    }

    const existing = await this.repository.findBySlugAndLocale(
      normalizedSlug,
      input.payload.locale,
      true,
    );

    const saved = await this.repository.upsertPageWithRevision({
      input: { ...input.payload, slug: normalizedSlug },
      authorUserId: input.actor.userId,
      beforeSnapshot: existing,
    });

    await this.auditLogger.record({
      actorUserId: input.actor.userId,
      action: existing ? "CMS_PAGE_UPDATED" : "CMS_PAGE_CREATED",
      resource: "CmsPage",
      resourceId: saved.id,
      metadata: {
        slug: saved.slug,
        locale: saved.locale,
        status: saved.status,
        version: saved.version,
      },
    });

    return Result.ok(saved);
  }
}
