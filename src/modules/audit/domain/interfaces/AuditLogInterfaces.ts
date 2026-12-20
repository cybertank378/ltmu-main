export type CmsAuditAction =
  | "CREATE"
  | "UPDATE"
  | "DELETE"
  | "VERIFY"
  | "REJECT"
  | "ROLLBACK";

export interface AuditLogRecord {
  readonly id: string;
  readonly actorId: string | null;
  readonly actorRole: string;
  readonly entityType: string;
  readonly entityId: string;
  readonly action: CmsAuditAction;
  readonly beforeSnapshot: Record<string, unknown> | null;
  readonly afterSnapshot: Record<string, unknown> | null;
  readonly ipAddress: string | null;
  readonly createdAt: Date;
}

export interface CreateAuditLogInput {
  readonly actorId: string | null;
  readonly actorRole: string;
  readonly entityType: string;
  readonly entityId: string;
  readonly action: CmsAuditAction;
  readonly beforeSnapshot?: Record<string, unknown> | null;
  readonly afterSnapshot?: Record<string, unknown> | null;
  readonly ipAddress?: string | null;
}

export interface AuditLogRepository {
  create(input: CreateAuditLogInput): Promise<AuditLogRecord>;
  findById(id: string): Promise<AuditLogRecord | null>;
  listRecent(limit?: number): Promise<readonly AuditLogRecord[]>;
  restoreSnapshot(
    entityType: string,
    entityId: string,
    snapshot: Record<string, unknown>,
  ): Promise<boolean>;
}
