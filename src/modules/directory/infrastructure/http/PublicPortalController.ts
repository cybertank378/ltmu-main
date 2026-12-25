import { type NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { BaseController } from "@/core/base/BaseController";
import { createCsvDownloadHeaders } from "@/core/utils/CsvExportAdapter";
import { getOrSetFastCache } from "@/libs/fastCache";
import {
  exportPublicDirectoryCsv,
  getPublicDashboardSummary,
  listPublicDirectory,
} from "@/modules/directory/application/services/PublicPortalService";
import { TakmirPublicPortalAdapter } from "@/modules/directory/infrastructure/http/TakmirPublicPortalAdapter";
import { extractClientIp, publicApiRateLimiters } from "@/security/rateLimiter";

const directoryQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
  districtCode: z.string().trim().min(1).max(20).optional(),
  villageCode: z.string().trim().min(1).max(20).optional(),
  type: z.enum(["MASJID", "MUSHOLA"]).optional(),
  search: z.string().trim().min(1).max(120).optional(),
});

const exportQuerySchema = z.object({
  districtCode: z.string().trim().min(1).max(20).optional(),
  villageCode: z.string().trim().min(1).max(20).optional(),
  type: z.enum(["MASJID", "MUSHOLA"]).optional(),
  search: z.string().trim().min(1).max(120).optional(),
});

export class PublicPortalQueryService {
  private readonly takmirAdapter: TakmirPublicPortalAdapter;

  public constructor(
    takmirAdapter: TakmirPublicPortalAdapter = new TakmirPublicPortalAdapter(),
  ) {
    this.takmirAdapter = takmirAdapter;
  }

  public async getDashboardSummary() {
    return getOrSetFastCache("public:dashboard:summary", 60, async () => {
      const remote = await this.takmirAdapter.getDashboardSummary();
      if (remote) {
        return remote;
      }
      return getPublicDashboardSummary();
    });
  }

  public async listDirectory(filter: z.infer<typeof directoryQuerySchema>) {
    const remote = await this.takmirAdapter.listDirectory(filter);
    if (remote) {
      return remote;
    }
    return listPublicDirectory(filter);
  }

  public async exportDirectoryCsv(filter: z.infer<typeof exportQuerySchema>) {
    const remote = await this.takmirAdapter.exportDirectoryCsv(filter);
    if (remote) {
      return remote;
    }
    return exportPublicDirectoryCsv(filter);
  }
}

export class PublicPortalController extends BaseController {
  private readonly service: PublicPortalQueryService;

  public constructor(service: PublicPortalQueryService) {
    super();
    this.service = service;
  }

  public async dashboard(request?: NextRequest): Promise<NextResponse> {
    if (request) {
      const ip = extractClientIp(request.headers);
      const quota = publicApiRateLimiters.dashboard.consume(ip);
      if (!quota.allowed) {
        return NextResponse.json(
          {
            success: false,
            error: {
              code: "RATE_LIMITED",
              message: "Terlalu banyak permintaan. Silakan coba lagi nanti.",
            },
          },
          {
            status: 429,
            headers: { "Retry-After": String(quota.retryAfterSeconds) },
          },
        );
      }
    }

    try {
      const summary = await this.service.getDashboardSummary();
      return this.ok(summary);
    } catch {
      return this.internalServerError(
        "Gagal memuat ringkasan dashboard publik.",
      );
    }
  }

  public async directory(request: NextRequest): Promise<NextResponse> {
    const ip = extractClientIp(request.headers);
    const quota = publicApiRateLimiters.directory.consume(ip);
    if (!quota.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "RATE_LIMITED",
            message: "Terlalu banyak permintaan direktori.",
          },
        },
        {
          status: 429,
          headers: { "Retry-After": String(quota.retryAfterSeconds) },
        },
      );
    }

    const params = Object.fromEntries(request.nextUrl.searchParams.entries());
    const parsed = directoryQuerySchema.safeParse(params);
    if (!parsed.success) {
      return this.unprocessableEntity(
        "Parameter filter direktori tidak valid.",
      );
    }

    try {
      const result = await this.service.listDirectory(parsed.data);
      return this.ok(result.items, { pagination: result.meta });
    } catch {
      return this.internalServerError("Gagal memuat direktori masjid publik.");
    }
  }

  public async exportCsv(request: NextRequest): Promise<NextResponse> {
    const ip = extractClientIp(request.headers);
    const quota = publicApiRateLimiters.exportCsv.consume(ip);
    if (!quota.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "RATE_LIMITED",
            message: "Batas ekspor CSV tercapai. Tunggu sebentar.",
          },
        },
        {
          status: 429,
          headers: { "Retry-After": String(quota.retryAfterSeconds) },
        },
      );
    }

    const params = Object.fromEntries(request.nextUrl.searchParams.entries());
    const parsed = exportQuerySchema.safeParse(params);
    if (!parsed.success) {
      return this.unprocessableEntity(
        "Parameter ekspor direktori tidak valid.",
      );
    }

    try {
      const csvContent = await this.service.exportDirectoryCsv(parsed.data);
      return new NextResponse(csvContent, {
        status: 200,
        headers: createCsvDownloadHeaders(
          "direktori-masjid-ltmnu-tangerang.csv",
        ),
      });
    } catch {
      return this.internalServerError(
        "Gagal mengekspor data direktori masjid.",
      );
    }
  }
}
