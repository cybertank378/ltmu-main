import type { PrismaClient } from "@/generated/prisma/client";
import { prisma as defaultPrisma } from "@/libs/prisma";
import type {
  ActivityFrequency,
  ActivityScheduleRecord,
  ActivityScheduleRepository,
  ListActivitySchedulesFilter,
  UpsertActivityScheduleData,
} from "@/modules/program/domain/interfaces/ActivityScheduleInterfaces";

export class PrismaActivityScheduleRepository
  implements ActivityScheduleRepository
{
  private readonly prisma: PrismaClient;

  public constructor(prisma: PrismaClient = defaultPrisma) {
    this.prisma = prisma;
  }

  public async list(
    filter?: ListActivitySchedulesFilter,
  ): Promise<readonly ActivityScheduleRecord[]> {
    const rows = await this.prisma.activitySchedule.findMany({
      where: {
        ...(filter?.frequency ? { frequency: filter.frequency } : {}),
        ...(filter?.districtName && filter.districtName !== "ALL"
          ? { districtName: filter.districtName }
          : {}),
        ...(filter?.onlyActive ? { isActive: true } : {}),
      },
      orderBy: [{ startDate: "asc" }, { createdAt: "desc" }],
    });

    return rows.map((row) => ({
      ...row,
      frequency: row.frequency as ActivityFrequency,
    }));
  }

  public async findById(id: string): Promise<ActivityScheduleRecord | null> {
    const row = await this.prisma.activitySchedule.findUnique({
      where: { id },
    });
    if (!row) {
      return null;
    }
    return {
      ...row,
      frequency: row.frequency as ActivityFrequency,
    };
  }

  public async upsert(
    data: UpsertActivityScheduleData,
  ): Promise<ActivityScheduleRecord> {
    if (data.id) {
      const updated = await this.prisma.activitySchedule.update({
        where: { id: data.id },
        data: {
          programId: data.programId ?? null,
          title: data.title,
          description: data.description ?? null,
          frequency: data.frequency,
          districtName: data.districtName,
          location: data.location,
          startDate: data.startDate,
          endDate: data.endDate ?? null,
          timeLabel: data.timeLabel,
          coverImageUrl: data.coverImageUrl ?? null,
          coverImageAlt: data.coverImageAlt ?? null,
          isActive: data.isActive,
        },
      });
      return {
        ...updated,
        frequency: updated.frequency as ActivityFrequency,
      };
    }

    const created = await this.prisma.activitySchedule.create({
      data: {
        programId: data.programId ?? null,
        title: data.title,
        description: data.description ?? null,
        frequency: data.frequency,
        districtName: data.districtName,
        location: data.location,
        startDate: data.startDate,
        endDate: data.endDate ?? null,
        timeLabel: data.timeLabel,
        coverImageUrl: data.coverImageUrl ?? null,
        coverImageAlt: data.coverImageAlt ?? null,
        isActive: data.isActive,
      },
    });
    return {
      ...created,
      frequency: created.frequency as ActivityFrequency,
    };
  }

  public async deleteById(id: string): Promise<void> {
    await this.prisma.activitySchedule.delete({ where: { id } });
  }
}
