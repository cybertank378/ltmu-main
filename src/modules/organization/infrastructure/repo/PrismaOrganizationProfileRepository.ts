import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import { prisma as defaultPrisma } from "@/libs/prisma";
import type {
  OrganizationProfileRecord,
  OrganizationProfileRepository,
  UpdateOrganizationProfileData,
} from "@/modules/organization/domain/interfaces/OrganizationProfileInterfaces";

function parseMissionList(value: unknown): readonly string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.filter((item): item is string => typeof item === "string");
}

export class PrismaOrganizationProfileRepository
  implements OrganizationProfileRepository
{
  private readonly prisma: PrismaClient;

  public constructor(prisma: PrismaClient = defaultPrisma) {
    this.prisma = prisma;
  }

  public async getDefault(): Promise<OrganizationProfileRecord | null> {
    const row = await this.prisma.organizationProfile.findUnique({
      where: { id: "default" },
    });
    if (!row) {
      return null;
    }
    return {
      ...row,
      missionJson: parseMissionList(row.missionJson),
      strategicGoalsJson: parseMissionList(row.strategicGoalsJson),
    };
  }

  public async upsertDefault(
    data: UpdateOrganizationProfileData,
  ): Promise<OrganizationProfileRecord> {
    const row = await this.prisma.organizationProfile.upsert({
      where: { id: "default" },
      update: {
        name: data.name,
        tagline: data.tagline ?? null,
        vision: data.vision,
        missionJson: data.missionJson as unknown as Prisma.InputJsonValue,
        strategicGoalsJson: (data.strategicGoalsJson ??
          []) as unknown as Prisma.InputJsonValue,
        skNumber: data.skNumber,
        secretariatAddress: data.secretariatAddress,
        mapsExternalUrl: data.mapsExternalUrl ?? null,
        email: data.email,
        phone: data.phone,
        whatsappNumber: data.whatsappNumber,
      },
      create: {
        id: "default",
        name: data.name,
        tagline: data.tagline ?? null,
        vision: data.vision,
        missionJson: data.missionJson as unknown as Prisma.InputJsonValue,
        strategicGoalsJson: (data.strategicGoalsJson ??
          []) as unknown as Prisma.InputJsonValue,
        skNumber: data.skNumber,
        secretariatAddress: data.secretariatAddress,
        mapsExternalUrl: data.mapsExternalUrl ?? null,
        email: data.email,
        phone: data.phone,
        whatsappNumber: data.whatsappNumber,
      },
    });

    return {
      ...row,
      missionJson: parseMissionList(row.missionJson),
      strategicGoalsJson: parseMissionList(row.strategicGoalsJson),
    };
  }
}
