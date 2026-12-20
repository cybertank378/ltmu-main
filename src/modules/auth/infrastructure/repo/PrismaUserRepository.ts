import type { PrismaClient } from "@/generated/prisma/client";
import { prisma as defaultPrisma } from "@/libs/prisma";
import {
  UserEntity,
  type UserRole,
} from "@/modules/auth/domain/entities/UserEntity";
import type { UserRepository } from "@/modules/auth/domain/interfaces/UserInterfaces";

export class PrismaUserRepository implements UserRepository {
  private readonly prisma: PrismaClient;

  public constructor(prisma: PrismaClient = defaultPrisma) {
    this.prisma = prisma;
  }

  public async findByEmail(email: string): Promise<UserEntity | null> {
    const row = await this.prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
    });

    if (!row) {
      return null;
    }

    return new UserEntity({
      id: row.id,
      name: row.name,
      email: row.email,
      passwordHash: row.passwordHash,
      role: row.role as UserRole,
      isActive: row.isActive,
      lastLoginAt: row.lastLoginAt,
    });
  }

  public async findById(id: string): Promise<UserEntity | null> {
    const row = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!row) {
      return null;
    }

    return new UserEntity({
      id: row.id,
      name: row.name,
      email: row.email,
      passwordHash: row.passwordHash,
      role: row.role as UserRole,
      isActive: row.isActive,
      lastLoginAt: row.lastLoginAt,
    });
  }

  public async updateLastLoginAt(id: string, loginAt: Date): Promise<void> {
    await this.prisma.user.update({
      where: { id },
      data: { lastLoginAt: loginAt },
    });
  }
}
