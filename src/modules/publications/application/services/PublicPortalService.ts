import { cacheTag } from "next/cache";
import {
  buildPaginationMeta,
  calculatePaginationOffset,
  normalizePaginationQuery,
  type PaginatedResult,
} from "@/core/base/PaginationDTO";
import {
  type CsvColumn,
  generateCsvWithUtf8Bom,
} from "@/core/utils/CsvExportAdapter";
import type { PublicDirectoryMosqueType } from "@/modules/publications/domain/builders/PublicDirectoryQueryBuilder";
import type { PublicationResponseDTO } from "@/modules/publications/domain/dto/PublicationDTO";
import { PublicPortalRepository } from "@/modules/publications/infrastructure/repo/PublicPortalRepository";

type MosqueType = PublicDirectoryMosqueType;

const portalRepository = new PublicPortalRepository();

export interface PublicDashboardSummaryDTO {
  readonly totalDistricts: number;
  readonly totalVillages: number;
  readonly totalMasjids: number;
  readonly totalMusholas: number;
  readonly totalPublishedArticles: number;
  readonly totalFacilitiesMaster: number;
  readonly totalIndicatorsMaster: number;
}

export interface DirectoryEntryDTO {
  readonly id: string;
  readonly name: string;
  readonly type: MosqueType;
  readonly tipologi: string | null;
  readonly address: string;
  readonly districtName: string;
  readonly villageName: string;
  readonly capacity: number | null;
  readonly isPremium: boolean;
  readonly subdomainSlug: string | null;
}

export interface DirectoryQueryFilter {
  readonly page?: number;
  readonly limit?: number;
  readonly districtCode?: string;
  readonly villageCode?: string;
  readonly type?: MosqueType;
  readonly search?: string;
}

export interface PortalHomeDataDTO {
  readonly summary: PublicDashboardSummaryDTO;
  readonly featuredPublications: readonly PublicationResponseDTO[];
  readonly featuredDirectory: readonly DirectoryEntryDTO[];
}

const DEFAULT_FALLBACK_SUMMARY: PublicDashboardSummaryDTO = {
  totalDistricts: 13,
  totalVillages: 104,
  totalMasjids: 0,
  totalMusholas: 0,
  totalPublishedArticles: 0,
  totalFacilitiesMaster: 56,
  totalIndicatorsMaster: 28,
};

export const DIRECTORY_CSV_COLUMNS: readonly CsvColumn<DirectoryEntryDTO>[] = [
  { header: "ID", accessor: (row) => row.id },
  { header: "Nama Masjid/Mushola", accessor: (row) => row.name },
  { header: "Jenis", accessor: (row) => row.type },
  { header: "Tipologi", accessor: (row) => row.tipologi ?? "-" },
  { header: "Alamat", accessor: (row) => row.address },
  { header: "Kecamatan", accessor: (row) => row.districtName },
  { header: "Kelurahan", accessor: (row) => row.villageName },
  { header: "Kapasitas Jamaah", accessor: (row) => row.capacity ?? "" },
  {
    header: "Status Premium",
    accessor: (row) => (row.isPremium ? "Terverifikasi Premium" : "Basic"),
  },
  {
    header: "Subdomain",
    accessor: (row) =>
      row.subdomainSlug ? `${row.subdomainSlug}.ltmnukotatangerang.com` : "-",
  },
];

export async function getPublicDashboardSummary(): Promise<PublicDashboardSummaryDTO> {
  const counts = await portalRepository.countDashboardSummary();

  return {
    totalDistricts:
      counts.totalDistricts || DEFAULT_FALLBACK_SUMMARY.totalDistricts,
    totalVillages:
      counts.totalVillages || DEFAULT_FALLBACK_SUMMARY.totalVillages,
    totalMasjids: counts.totalMasjids,
    totalMusholas: counts.totalMusholas,
    totalPublishedArticles: counts.totalPublishedArticles,
    totalFacilitiesMaster:
      counts.totalFacilitiesMaster ||
      DEFAULT_FALLBACK_SUMMARY.totalFacilitiesMaster,
    totalIndicatorsMaster:
      counts.totalIndicatorsMaster ||
      DEFAULT_FALLBACK_SUMMARY.totalIndicatorsMaster,
  };
}

export async function listPublicDirectory(
  filter: DirectoryQueryFilter,
): Promise<PaginatedResult<DirectoryEntryDTO>> {
  const pagination = normalizePaginationQuery({
    page: filter.page,
    limit: filter.limit,
  });

  const { records, totalItems } = await portalRepository.findDirectoryPaginated(
    filter,
    calculatePaginationOffset(pagination),
    pagination.limit,
  );

  const items: DirectoryEntryDTO[] = records.map((record) => ({
    id: record.id,
    name: record.name,
    type: record.type,
    tipologi: record.tipologi,
    address: record.address,
    districtName: record.district.name,
    villageName: record.village.name,
    capacity: record.capacity,
    isPremium: record.isPremium,
    subdomainSlug: record.subdomainSlug,
  }));

  return {
    items,
    meta: buildPaginationMeta(pagination, totalItems),
  };
}

export async function exportPublicDirectoryCsv(
  filter: DirectoryQueryFilter,
): Promise<string> {
  const records = await portalRepository.findDirectoryForExport(filter);

  const rows: DirectoryEntryDTO[] = records.map((record) => ({
    id: record.id,
    name: record.name,
    type: record.type,
    tipologi: record.tipologi,
    address: record.address,
    districtName: record.district.name,
    villageName: record.village.name,
    capacity: record.capacity,
    isPremium: record.isPremium,
    subdomainSlug: record.subdomainSlug,
  }));

  return generateCsvWithUtf8Bom(rows, DIRECTORY_CSV_COLUMNS);
}

export async function getCachedPortalHomeData(): Promise<PortalHomeDataDTO> {
  "use cache";
  cacheTag("publications", "public-directory");

  try {
    const [summary, articles, directory] = await Promise.all([
      getPublicDashboardSummary(),
      portalRepository.findFeaturedArticles(6),
      listPublicDirectory({ page: 1, limit: 6 }),
    ]);

    return {
      summary,
      featuredPublications: articles.map((article) => ({
        id: article.id,
        title: article.title,
        slug: article.slug,
        excerpt: article.excerpt,
        content: article.content,
        category: article.category,
        coverImage: article.coverImage,
        status: article.status,
        authorUserId: article.authorUserId,
        publishedAt: article.publishedAt
          ? article.publishedAt.toISOString()
          : null,
        deletedAt: article.deletedAt ? article.deletedAt.toISOString() : null,
        createdAt: article.createdAt.toISOString(),
        updatedAt: article.updatedAt.toISOString(),
      })),
      featuredDirectory: directory.items,
    };
  } catch {
    return {
      summary: DEFAULT_FALLBACK_SUMMARY,
      featuredPublications: [],
      featuredDirectory: [],
    };
  }
}
