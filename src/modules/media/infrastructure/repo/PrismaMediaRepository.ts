import type { CmsMedia, PrismaClient } from "@/generated/prisma/client";
import { prisma as defaultPrisma } from "@/libs/prisma";
import type {
  MediaResponseDTO,
  MediaStorageProvider,
} from "@/modules/media/domain/dto/MediaDTO";
import type { MediaRepositoryPort } from "@/modules/media/domain/interfaces/MediaInterfaces";

function mapMedia(record: CmsMedia): MediaResponseDTO {
  return {
    id: record.id,
    fileName: record.fileName,
    storageKey: record.storageKey,
    publicUrl: record.publicUrl,
    storageProvider: record.storageProvider,
    mimeType: record.mimeType,
    sizeBytes: record.sizeBytes,
    width: record.width,
    height: record.height,
    altTextId: record.altTextId,
    altTextEn: record.altTextEn,
    uploadedById: record.uploadedById,
    createdAt: record.createdAt.toISOString(),
  };
}

export class PrismaMediaRepository implements MediaRepositoryPort {
  private readonly prisma: PrismaClient;

  public constructor(prismaClient: PrismaClient = defaultPrisma) {
    this.prisma = prismaClient;
  }

  public async create(data: {
    readonly fileName: string;
    readonly storageKey: string;
    readonly publicUrl: string;
    readonly storageProvider: MediaStorageProvider;
    readonly mimeType: string;
    readonly sizeBytes: number;
    readonly width: number | null;
    readonly height: number | null;
    readonly altTextId: string;
    readonly altTextEn: string;
    readonly uploadedById: string;
  }): Promise<MediaResponseDTO> {
    const created = await this.prisma.cmsMedia.create({ data });
    return mapMedia(created);
  }

  public async list(search?: string): Promise<readonly MediaResponseDTO[]> {
    const records = await this.prisma.cmsMedia.findMany({
      where: search
        ? {
            OR: [
              { fileName: { contains: search, mode: "insensitive" } },
              { altTextId: { contains: search, mode: "insensitive" } },
              { altTextEn: { contains: search, mode: "insensitive" } },
            ],
          }
        : undefined,
      orderBy: { createdAt: "desc" },
      take: 60,
    });
    return records.map(mapMedia);
  }

  public async updateAltText(
    id: string,
    altTextId: string,
    altTextEn: string,
  ): Promise<MediaResponseDTO | null> {
    const existing = await this.prisma.cmsMedia.findUnique({ where: { id } });
    if (!existing) {
      return null;
    }
    const updated = await this.prisma.cmsMedia.update({
      where: { id },
      data: { altTextId, altTextEn },
    });
    return mapMedia(updated);
  }
}
