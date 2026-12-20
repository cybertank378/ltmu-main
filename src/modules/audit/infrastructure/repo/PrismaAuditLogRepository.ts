import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import { prisma as defaultPrisma } from "@/libs/prisma";
import type {
  AuditLogRecord,
  AuditLogRepository,
  CmsAuditAction,
  CreateAuditLogInput,
} from "@/modules/audit/domain/interfaces/AuditLogInterfaces";

function asRecord(value: unknown): Record<string, unknown> | null {
  if (typeof value === "object" && value !== null && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return null;
}

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function asOptionalString(value: unknown): string | null {
  return typeof value === "string" ? value : null;
}

function asNumber(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function asBoolean(value: unknown, fallback = true): boolean {
  return typeof value === "boolean" ? value : fallback;
}

export class PrismaAuditLogRepository implements AuditLogRepository {
  private readonly prisma: PrismaClient;

  public constructor(prisma: PrismaClient = defaultPrisma) {
    this.prisma = prisma;
  }

  public async create(input: CreateAuditLogInput): Promise<AuditLogRecord> {
    // Autentikasi SSO berasal dari Takmir Digital, sehingga actorId belum tentu ada
    // pada tabel lokal User. Simpan selalu di actorUserId (tanpa FK), dan isi
    // actorId (FK ke User) hanya bila ID tersebut terdaftar secara lokal.
    const localActor = input.actorId
      ? await this.prisma.user.findUnique({
          where: { id: input.actorId },
          select: { id: true },
        })
      : null;

    const row = await this.prisma.auditLog.create({
      data: {
        actorId: localActor ? input.actorId : null,
        actorUserId: input.actorId,
        actorRole: input.actorRole,
        entityType: input.entityType,
        entityId: input.entityId,
        resource: input.entityType,
        resourceId: input.entityId,
        action: input.action,
        ...(input.beforeSnapshot !== undefined
          ? {
              beforeSnapshot:
                input.beforeSnapshot as unknown as Prisma.InputJsonValue,
            }
          : {}),
        ...(input.afterSnapshot !== undefined
          ? {
              afterSnapshot:
                input.afterSnapshot as unknown as Prisma.InputJsonValue,
            }
          : {}),
        ipAddress: input.ipAddress ?? null,
      },
    });

    return {
      id: row.id,
      actorId: row.actorId ?? row.actorUserId,
      actorRole: row.actorRole ?? "SYSTEM",
      entityType: row.entityType ?? row.resource,
      entityId: row.entityId ?? row.resourceId ?? "",
      action: row.action as CmsAuditAction,
      beforeSnapshot: asRecord(row.beforeSnapshot),
      afterSnapshot: asRecord(row.afterSnapshot),
      ipAddress: row.ipAddress,
      createdAt: row.createdAt,
    };
  }

  public async findById(id: string): Promise<AuditLogRecord | null> {
    const row = await this.prisma.auditLog.findUnique({
      where: { id },
    });
    if (!row) {
      return null;
    }
    return {
      id: row.id,
      actorId: row.actorId ?? row.actorUserId,
      actorRole: row.actorRole ?? "SYSTEM",
      entityType: row.entityType ?? row.resource,
      entityId: row.entityId ?? row.resourceId ?? "",
      action: row.action as CmsAuditAction,
      beforeSnapshot: asRecord(row.beforeSnapshot),
      afterSnapshot: asRecord(row.afterSnapshot),
      ipAddress: row.ipAddress,
      createdAt: row.createdAt,
    };
  }

  public async listRecent(limit = 50): Promise<readonly AuditLogRecord[]> {
    const rows = await this.prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: limit,
    });

    return rows.map((row) => ({
      id: row.id,
      actorId: row.actorId ?? row.actorUserId,
      actorRole: row.actorRole ?? "SYSTEM",
      entityType: row.entityType ?? row.resource,
      entityId: row.entityId ?? row.resourceId ?? "",
      action: row.action as CmsAuditAction,
      beforeSnapshot: asRecord(row.beforeSnapshot),
      afterSnapshot: asRecord(row.afterSnapshot),
      ipAddress: row.ipAddress,
      createdAt: row.createdAt,
    }));
  }

  public async restoreSnapshot(
    entityType: string,
    entityId: string,
    snapshot: Record<string, unknown>,
  ): Promise<boolean> {
    switch (entityType) {
      case "HeroSlide": {
        await this.prisma.heroSlide.upsert({
          where: { id: entityId },
          update: {
            title: asString(snapshot.title),
            subtitle: asString(snapshot.subtitle),
            imageUrl: asString(snapshot.imageUrl),
            imageAlt: asString(snapshot.imageAlt),
            ctaLabel: asOptionalString(snapshot.ctaLabel),
            ctaHref: asOptionalString(snapshot.ctaHref),
            sortOrder: asNumber(snapshot.sortOrder, 0),
            isActive: asBoolean(snapshot.isActive, true),
          },
          create: {
            id: entityId,
            title: asString(snapshot.title),
            subtitle: asString(snapshot.subtitle),
            imageUrl: asString(snapshot.imageUrl),
            imageAlt: asString(snapshot.imageAlt),
            ctaLabel: asOptionalString(snapshot.ctaLabel),
            ctaHref: asOptionalString(snapshot.ctaHref),
            sortOrder: asNumber(snapshot.sortOrder, 0),
            isActive: asBoolean(snapshot.isActive, true),
          },
        });
        return true;
      }

      case "OrganizationProfile": {
        await this.prisma.organizationProfile.upsert({
          where: { id: entityId },
          update: {
            name: asString(snapshot.name),
            tagline: asOptionalString(snapshot.tagline),
            vision: asString(snapshot.vision),
            missionJson: (snapshot.missionJson ??
              []) as unknown as Prisma.InputJsonValue,
            skNumber: asString(snapshot.skNumber),
            secretariatAddress: asString(snapshot.secretariatAddress),
            mapsExternalUrl: asOptionalString(snapshot.mapsExternalUrl),
            email: asString(snapshot.email),
            phone: asString(snapshot.phone),
            whatsappNumber: asString(snapshot.whatsappNumber),
          },
          create: {
            id: entityId,
            name: asString(snapshot.name),
            tagline: asOptionalString(snapshot.tagline),
            vision: asString(snapshot.vision),
            missionJson: (snapshot.missionJson ??
              []) as unknown as Prisma.InputJsonValue,
            skNumber: asString(snapshot.skNumber),
            secretariatAddress: asString(snapshot.secretariatAddress),
            mapsExternalUrl: asOptionalString(snapshot.mapsExternalUrl),
            email: asString(snapshot.email),
            phone: asString(snapshot.phone),
            whatsappNumber: asString(snapshot.whatsappNumber),
          },
        });
        return true;
      }

      case "BoardMember": {
        await this.prisma.boardMember.upsert({
          where: { id: entityId },
          update: {
            name: asString(snapshot.name),
            position: asString(snapshot.position),
            division: asString(snapshot.division),
            photoUrl: asOptionalString(snapshot.photoUrl),
            photoAlt: asOptionalString(snapshot.photoAlt),
            bio: asOptionalString(snapshot.bio),
            sortOrder: asNumber(snapshot.sortOrder, 0),
            isActive: asBoolean(snapshot.isActive, true),
          },
          create: {
            id: entityId,
            profileId: asString(snapshot.profileId, "default"),
            name: asString(snapshot.name),
            position: asString(snapshot.position),
            division: asString(snapshot.division),
            photoUrl: asOptionalString(snapshot.photoUrl),
            photoAlt: asOptionalString(snapshot.photoAlt),
            bio: asOptionalString(snapshot.bio),
            sortOrder: asNumber(snapshot.sortOrder, 0),
            isActive: asBoolean(snapshot.isActive, true),
          },
        });
        return true;
      }

      case "SiteSetting": {
        await this.prisma.siteSetting.upsert({
          where: { id: entityId },
          update: {
            siteName: asString(snapshot.siteName, "LTMNU Kota Tangerang"),
            logoUrl: asOptionalString(snapshot.logoUrl),
            faviconUrl: asOptionalString(snapshot.faviconUrl),
            whatsappNumber: asString(snapshot.whatsappNumber),
            whatsappGreeting: asOptionalString(snapshot.whatsappGreeting),
            email: asString(snapshot.email),
            address: asString(snapshot.address),
            socialLinksJson: (snapshot.socialLinksJson ??
              {}) as unknown as Prisma.InputJsonValue,
            ga4MeasurementId: asOptionalString(snapshot.ga4MeasurementId),
            gtmContainerId: asOptionalString(snapshot.gtmContainerId),
            seoDefaultTitle: asOptionalString(snapshot.seoDefaultTitle),
            seoDefaultDesc: asOptionalString(snapshot.seoDefaultDesc),
          },
          create: {
            id: entityId,
            siteName: asString(snapshot.siteName, "LTMNU Kota Tangerang"),
            logoUrl: asOptionalString(snapshot.logoUrl),
            faviconUrl: asOptionalString(snapshot.faviconUrl),
            whatsappNumber: asString(snapshot.whatsappNumber),
            whatsappGreeting: asOptionalString(snapshot.whatsappGreeting),
            email: asString(snapshot.email),
            address: asString(snapshot.address),
            socialLinksJson: (snapshot.socialLinksJson ??
              {}) as unknown as Prisma.InputJsonValue,
            ga4MeasurementId: asOptionalString(snapshot.ga4MeasurementId),
            gtmContainerId: asOptionalString(snapshot.gtmContainerId),
            seoDefaultTitle: asOptionalString(snapshot.seoDefaultTitle),
            seoDefaultDesc: asOptionalString(snapshot.seoDefaultDesc),
          },
        });
        return true;
      }

      default:
        return false;
    }
  }
}
