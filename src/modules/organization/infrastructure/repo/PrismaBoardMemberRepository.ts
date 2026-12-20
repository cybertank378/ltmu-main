import type { PrismaClient } from "@/generated/prisma/client";
import { prisma as defaultPrisma } from "@/libs/prisma";
import type {
  BoardMemberRecord,
  BoardMemberRepository,
  UpsertBoardMemberData,
} from "@/modules/organization/domain/interfaces/BoardMemberInterfaces";

export class PrismaBoardMemberRepository implements BoardMemberRepository {
  private readonly prisma: PrismaClient;

  public constructor(prisma: PrismaClient = defaultPrisma) {
    this.prisma = prisma;
  }

  public async listAll(): Promise<readonly BoardMemberRecord[]> {
    return this.prisma.boardMember.findMany({
      orderBy: [{ division: "asc" }, { sortOrder: "asc" }],
    });
  }

  public async findById(id: string): Promise<BoardMemberRecord | null> {
    return this.prisma.boardMember.findUnique({ where: { id } });
  }

  public async upsert(data: UpsertBoardMemberData): Promise<BoardMemberRecord> {
    if (data.id) {
      return this.prisma.boardMember.update({
        where: { id: data.id },
        data: {
          name: data.name,
          position: data.position,
          division: data.division,
          photoUrl: data.photoUrl ?? null,
          photoAlt: data.photoAlt ?? null,
          bio: data.bio ?? null,
          sortOrder: data.sortOrder,
          isActive: data.isActive,
        },
      });
    }

    return this.prisma.boardMember.create({
      data: {
        profileId: "default",
        name: data.name,
        position: data.position,
        division: data.division,
        photoUrl: data.photoUrl ?? null,
        photoAlt: data.photoAlt ?? null,
        bio: data.bio ?? null,
        sortOrder: data.sortOrder,
        isActive: data.isActive,
      },
    });
  }

  public async deleteById(id: string): Promise<void> {
    await this.prisma.boardMember.delete({ where: { id } });
  }
}
