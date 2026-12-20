import { logWarn, redactSensitiveData } from "@/libs/serverLog";
import { SecurityAuditRepository } from "@/modules/audit/infrastructure/repo/SecurityAuditRepository";

export interface AuditLogInput {
  readonly actorUserId?: string | null;
  readonly masjidId?: string | null;
  readonly action: string;
  readonly resource: string;
  readonly resourceId?: string | null;
  readonly ipAddress?: string | null;
  readonly metadata?: Record<string, unknown>;
}

export interface AuditLoggerPort {
  record(input: AuditLogInput): Promise<void>;
}

export class PrismaAuditLogger implements AuditLoggerPort {
  private readonly repository: SecurityAuditRepository;

  public constructor(
    repository: SecurityAuditRepository = new SecurityAuditRepository(),
  ) {
    this.repository = repository;
  }

  public async record(input: AuditLogInput): Promise<void> {
    try {
      const sanitizedMetadata = input.metadata
        ? (redactSensitiveData(input.metadata) as Record<string, unknown>)
        : undefined;

      await this.repository.create({
        actorUserId: input.actorUserId ?? null,
        masjidId: input.masjidId ?? null,
        action: input.action,
        resource: input.resource,
        resourceId: input.resourceId ?? null,
        ipAddress: input.ipAddress ?? null,
        ...(sanitizedMetadata !== undefined
          ? { metadata: sanitizedMetadata }
          : {}),
      });
    } catch {
      logWarn("Failed to persist immutable AuditLog entry.", {
        action: input.action,
        resource: input.resource,
        resourceId: input.resourceId ?? null,
      });
    }
  }
}
