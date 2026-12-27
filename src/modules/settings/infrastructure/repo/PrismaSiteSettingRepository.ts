import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import { prisma as defaultPrisma } from "@/libs/prisma";
import { resolveLocalUserId } from "@/libs/resolveLocalUserId";
import type {
  SiteSettingRecord,
  SiteSettingRepository,
  UpdateSiteSettingData,
} from "@/modules/settings/domain/interfaces/SiteSettingInterfaces";

function parseSocialLinks(value: unknown): Record<string, string> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return {};
  }
  const output: Record<string, string> = {};
  for (const [key, val] of Object.entries(value)) {
    if (typeof val === "string") {
      output[key] = val;
    }
  }
  return output;
}

export class PrismaSiteSettingRepository implements SiteSettingRepository {
  private readonly prisma: PrismaClient;

  public constructor(prisma: PrismaClient = defaultPrisma) {
    this.prisma = prisma;
  }

  public async getDefault(): Promise<SiteSettingRecord | null> {
    const row = await this.prisma.siteSetting.findUnique({
      where: { id: "default" },
    });
    if (!row) {
      return null;
    }
    return {
      ...row,
      socialLinksJson: parseSocialLinks(row.socialLinksJson),
    };
  }

  public async upsertDefault(
    data: UpdateSiteSettingData,
  ): Promise<SiteSettingRecord> {
    const updatedById = data.updatedById
      ? await resolveLocalUserId(this.prisma, data.updatedById)
      : null;
    const row = await this.prisma.siteSetting.upsert({
      where: { id: "default" },
      update: {
        siteName: data.siteName,
        logoUrl: data.logoUrl ?? null,
        faviconUrl: data.faviconUrl ?? null,
        whatsappNumber: data.whatsappNumber,
        whatsappGreeting: data.whatsappGreeting ?? null,
        email: data.email,
        address: data.address,
        socialLinksJson:
          data.socialLinksJson as unknown as Prisma.InputJsonValue,
        ga4MeasurementId: data.ga4MeasurementId ?? null,
        gtmContainerId: data.gtmContainerId ?? null,
        seoDefaultTitle: data.seoDefaultTitle ?? null,
        seoDefaultDesc: data.seoDefaultDesc ?? null,
        updatedById,
      },
      create: {
        id: "default",
        siteName: data.siteName,
        logoUrl: data.logoUrl ?? null,
        faviconUrl: data.faviconUrl ?? null,
        whatsappNumber: data.whatsappNumber,
        whatsappGreeting: data.whatsappGreeting ?? null,
        email: data.email,
        address: data.address,
        socialLinksJson:
          data.socialLinksJson as unknown as Prisma.InputJsonValue,
        ga4MeasurementId: data.ga4MeasurementId ?? null,
        gtmContainerId: data.gtmContainerId ?? null,
        seoDefaultTitle: data.seoDefaultTitle ?? null,
        seoDefaultDesc: data.seoDefaultDesc ?? null,
        updatedById,
      },
    });

    return {
      ...row,
      socialLinksJson: parseSocialLinks(row.socialLinksJson),
    };
  }
}
