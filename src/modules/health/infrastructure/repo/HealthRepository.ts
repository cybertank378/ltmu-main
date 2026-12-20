import { prisma } from "@/libs/prisma";

export interface HealthRepositoryPort {
  pingDatabase(): Promise<void>;
}

export class HealthRepository implements HealthRepositoryPort {
  public async pingDatabase(): Promise<void> {
    await prisma.$queryRaw`SELECT 1`;
  }
}
