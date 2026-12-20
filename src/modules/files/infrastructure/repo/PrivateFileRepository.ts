import { prisma } from "@/libs/prisma";
import type { PrivateDocumentDescriptor } from "@/security/privateFileGuard";

export interface PrivateFileRepositoryPort {
  findById(documentId: string): Promise<PrivateDocumentDescriptor | null>;
}

export class PrivateFileRepository implements PrivateFileRepositoryPort {
  public async findById(
    documentId: string,
  ): Promise<PrivateDocumentDescriptor | null> {
    return prisma.privateDocument.findUnique({
      where: { id: documentId },
    });
  }
}
