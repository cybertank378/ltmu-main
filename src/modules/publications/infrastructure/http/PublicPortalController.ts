import { type NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { BaseController } from "@/core/base/BaseController";
import { createCsvDownloadHeaders } from "@/core/utils/CsvExportAdapter";
import {
  exportPublicDirectoryCsv,
  getPublicDashboardSummary,
  listPublicDirectory,
} from "@/modules/publications/application/services/PublicPortalService";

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
  public getDashboardSummary() {
    return getPublicDashboardSummary();
  }

  public listDirectory(filter: z.infer<typeof directoryQuerySchema>) {
    return listPublicDirectory(filter);
  }

  public exportDirectoryCsv(filter: z.infer<typeof exportQuerySchema>) {
    return exportPublicDirectoryCsv(filter);
  }
}

export class PublicPortalController extends BaseController {
  private readonly service: PublicPortalQueryService;

  public constructor(service: PublicPortalQueryService) {
    super();
    this.service = service;
  }

  public async dashboard(): Promise<NextResponse> {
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
