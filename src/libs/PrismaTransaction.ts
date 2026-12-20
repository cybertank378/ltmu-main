import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import { prisma } from "@/libs/prisma";

export type PrismaTransactionClient = Prisma.TransactionClient;

export interface DatabaseTransactionRunner {
  run<T>(callback: (tx: PrismaTransactionClient) => Promise<T>): Promise<T>;
}

export class PrismaTransaction implements DatabaseTransactionRunner {
  private readonly prismaClient: PrismaClient;

  public constructor(prismaClient: PrismaClient = prisma) {
    this.prismaClient = prismaClient;
  }

  public async run<T>(
    callback: (tx: PrismaTransactionClient) => Promise<T>,
  ): Promise<T> {
    return this.prismaClient.$transaction(async (tx) => callback(tx), {
      maxWait: 5_000,
      timeout: 10_000,
    });
  }
}
