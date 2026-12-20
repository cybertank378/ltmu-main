import { env } from "@/core/config/env";
import { generateCsvWithUtf8Bom } from "@/core/utils/CsvExportAdapter";

export interface TakmirPublicDashboardSummary {
  readonly totalDistricts: number;
  readonly totalVillages: number;
  readonly totalMasjids: number;
  readonly totalMusholas: number;
}

export interface TakmirPublicDirectoryItem {
  readonly id: string;
  readonly name: string;
  readonly type: "MASJID" | "MUSHOLA";
  readonly tipologi: string | null;
  readonly address: string;
  readonly districtName: string;
  readonly villageName: string;
  readonly capacity: number | null;
  readonly isPremium: boolean;
}

export interface TakmirDirectoryFilter {
  readonly page?: number;
  readonly limit?: number;
  readonly districtCode?: string;
  readonly villageCode?: string;
  readonly type?: "MASJID" | "MUSHOLA";
  readonly search?: string;
}

interface RawTakmirDashboardPayload {
  readonly success?: boolean;
  readonly data?: {
    readonly summary?: {
      readonly totalPublishedMosques?: number;
      readonly totalPublishedMushollas?: number;
    };
    readonly districtRecaps?: readonly unknown[];
  };
}

interface RawTakmirMosqueDTO {
  readonly id?: string;
  readonly name?: string;
  readonly type?: string;
  readonly districtCode?: string;
  readonly districtName?: string;
  readonly subDistrictCode?: string;
  readonly subDistrictName?: string;
  readonly fullAddress?: string;
  readonly typology?: string | null;
  readonly capacity?: number | null;
  readonly verifiedAt?: string | null;
}

interface RawTakmirDirectoryPayload {
  readonly success?: boolean;
  readonly data?: readonly RawTakmirMosqueDTO[];
}

function normalizeBaseUrl(raw: string): string {
  return raw.replace(/\/+$/, "");
}

function mapTakmirMosque(
  item: RawTakmirMosqueDTO,
  index: number,
): TakmirPublicDirectoryItem {
  return {
    id: item.id ?? `takmir-${index}`,
    name: item.name ?? "Tanpa Nama",
    type: item.type === "MUSHOLLA" ? "MUSHOLA" : "MASJID",
    tipologi: item.typology ?? null,
    address: item.fullAddress ?? "-",
    districtName: item.districtName ?? "-",
    villageName: item.subDistrictName ?? "-",
    capacity: typeof item.capacity === "number" ? item.capacity : null,
    isPremium: Boolean(item.verifiedAt),
  };
}

export class TakmirPublicPortalAdapter {
  private readonly baseUrl: string;
  private readonly timeoutMs: number;

  public constructor(
    baseUrl: string = env.TAKMIR_API_BASE_URL,
    timeoutMs = 6_000,
  ) {
    this.baseUrl = normalizeBaseUrl(baseUrl);
    this.timeoutMs = timeoutMs;
  }

  public async getDashboardSummary(): Promise<TakmirPublicDashboardSummary | null> {
    try {
      const response = await fetch(`${this.baseUrl}/api/public/dashboard`, {
        method: "GET",
        headers: { accept: "application/json" },
        signal: AbortSignal.timeout(this.timeoutMs),
        cache: "no-store",
      });
      if (!response.ok) {
        return null;
      }

      const payload = (await response.json()) as RawTakmirDashboardPayload;
      if (!payload.data?.summary) {
        return null;
      }

      return {
        totalDistricts:
          Array.isArray(payload.data.districtRecaps) &&
          payload.data.districtRecaps.length > 0
            ? payload.data.districtRecaps.length
            : 13,
        totalVillages: 104,
        totalMasjids: payload.data.summary.totalPublishedMosques ?? 0,
        totalMusholas: payload.data.summary.totalPublishedMushollas ?? 0,
      };
    } catch {
      return null;
    }
  }

  public async fetchAllDirectoryItems(
    filter: TakmirDirectoryFilter,
  ): Promise<readonly TakmirPublicDirectoryItem[] | null> {
    const params = new URLSearchParams();
    if (filter.search?.trim()) {
      params.set("search", filter.search.trim());
    }
    if (filter.districtCode?.trim()) {
      params.set("districtCode", filter.districtCode.trim());
    }
    if (filter.type) {
      params.set("type", filter.type === "MUSHOLA" ? "MUSHOLLA" : "MASJID");
    }

    const qs = params.toString();
    const url = `${this.baseUrl}/api/public/directory${qs ? `?${qs}` : ""}`;

    try {
      const response = await fetch(url, {
        method: "GET",
        headers: { accept: "application/json" },
        signal: AbortSignal.timeout(this.timeoutMs),
        cache: "no-store",
      });
      if (!response.ok) {
        return null;
      }

      const payload = (await response.json()) as RawTakmirDirectoryPayload;
      if (!Array.isArray(payload.data)) {
        return null;
      }

      const villageCode = filter.villageCode?.trim();
      const filteredRaw = villageCode
        ? payload.data.filter((item) => item.subDistrictCode === villageCode)
        : payload.data;

      return filteredRaw.map((item, idx) => mapTakmirMosque(item, idx));
    } catch {
      return null;
    }
  }

  public async listDirectory(filter: TakmirDirectoryFilter): Promise<{
    readonly items: readonly TakmirPublicDirectoryItem[];
    readonly meta: {
      readonly page: number;
      readonly limit: number;
      readonly totalItems: number;
      readonly totalPages: number;
    };
  } | null> {
    const allItems = await this.fetchAllDirectoryItems(filter);
    if (!allItems) {
      return null;
    }

    const page = Math.max(1, filter.page ?? 1);
    const limit = Math.min(100, Math.max(1, filter.limit ?? 12));
    const totalItems = allItems.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / limit));
    const offset = (page - 1) * limit;

    return {
      items: allItems.slice(offset, offset + limit),
      meta: {
        page,
        limit,
        totalItems,
        totalPages,
      },
    };
  }

  public async exportDirectoryCsv(
    filter: TakmirDirectoryFilter,
  ): Promise<string | null> {
    const allItems = await this.fetchAllDirectoryItems(filter);
    if (!allItems) {
      return null;
    }

    return generateCsvWithUtf8Bom(allItems, [
      { header: "Nama", accessor: (item) => item.name },
      { header: "Jenis", accessor: (item) => item.type },
      { header: "Tipologi", accessor: (item) => item.tipologi ?? "" },
      { header: "Alamat", accessor: (item) => item.address },
      { header: "Kelurahan", accessor: (item) => item.villageName },
      { header: "Kecamatan", accessor: (item) => item.districtName },
      {
        header: "Kapasitas",
        accessor: (item) =>
          item.capacity !== null ? String(item.capacity) : "",
      },
      {
        header: "Status",
        accessor: (item) => (item.isPremium ? "Terverifikasi" : "Terdaftar"),
      },
    ]);
  }
}
