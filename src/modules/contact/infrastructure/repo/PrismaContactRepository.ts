import type { PrismaClient } from "@/generated/prisma/client";
import { prisma as defaultPrisma } from "@/libs/prisma";
import { resolveLocalUserId } from "@/libs/resolveLocalUserId";
import type {
  ContactCategoryType,
  ContactInboxStatus,
  ContactRepository,
  ContactSubmissionRecord,
  CreateContactSubmissionData,
} from "@/modules/contact/domain/interfaces/ContactInterfaces";

function mapContact(row: {
  id: string;
  type: string;
  fullName: string;
  email: string;
  phone: string | null;
  mosqueName: string | null;
  districtName: string | null;
  subject: string;
  message: string;
  status: string;
  repliedById: string | null;
  repliedAt: Date | null;
  createdAt: Date;
}): ContactSubmissionRecord {
  return {
    id: row.id,
    type: row.type as ContactCategoryType,
    fullName: row.fullName,
    email: row.email,
    phone: row.phone,
    mosqueName: row.mosqueName,
    districtName: row.districtName,
    subject: row.subject,
    message: row.message,
    status: row.status as ContactInboxStatus,
    repliedById: row.repliedById,
    repliedAt: row.repliedAt,
    createdAt: row.createdAt,
  };
}

export class PrismaContactRepository implements ContactRepository {
  private readonly prisma: PrismaClient;

  public constructor(prisma: PrismaClient = defaultPrisma) {
    this.prisma = prisma;
  }

  public async list(limit = 100): Promise<readonly ContactSubmissionRecord[]> {
    const rows = await this.prisma.contactSubmission.findMany({
      orderBy: { createdAt: "desc" },
      take: limit,
    });
    return rows.map(mapContact);
  }

  public async findById(id: string): Promise<ContactSubmissionRecord | null> {
    const row = await this.prisma.contactSubmission.findUnique({
      where: { id },
    });
    return row ? mapContact(row) : null;
  }

  public async create(
    data: CreateContactSubmissionData,
  ): Promise<ContactSubmissionRecord> {
    const row = await this.prisma.contactSubmission.create({
      data: {
        type: data.type,
        fullName: data.fullName,
        email: data.email,
        phone: data.phone ?? null,
        mosqueName: data.mosqueName ?? null,
        districtName: data.districtName ?? null,
        subject: data.subject,
        message: data.message,
        ipHash: data.ipHash ?? null,
        status: "NEW",
      },
    });
    return mapContact(row);
  }

  public async updateStatus(
    id: string,
    status: ContactInboxStatus,
    repliedById?: string | null,
  ): Promise<ContactSubmissionRecord> {
    const resolvedRepliedById =
      status === "REPLIED" && repliedById
        ? await resolveLocalUserId(this.prisma, repliedById)
        : null;
    const row = await this.prisma.contactSubmission.update({
      where: { id },
      data: {
        status,
        ...(status === "REPLIED"
          ? {
              repliedById: resolvedRepliedById,
              repliedAt: new Date(),
            }
          : {}),
      },
    });
    return mapContact(row);
  }
}
