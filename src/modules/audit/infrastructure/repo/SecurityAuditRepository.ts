import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/libs/prisma";

export interface SecurityAuditCreateData {
  readonly actorUserId: string | null;
  readonly masjidId: string | null;
  readonly action: string;
  readonly resource: string;
  readonly resourceId: string | null;
  readonly ipAddress: string | null;
  readonly metadata?: Record<string, unknown>;
}

export class SecurityAuditRepository {
  public async create(data: SecurityAuditCreateData): Promise<void> {
    await prisma.auditLog.create({
      data: {
        actorUserId: data.actorUserId,
        masjidId: data.masjidId,
        action: data.action,
        resource: data.resource,
        resourceId: data.resourceId,
        ipAddress: data.ipAddress,
        ...(data.metadata !== undefined
          ? { metadata: data.metadata as unknown as Prisma.InputJsonValue }
          : {}),
      },
    });
  }
}
