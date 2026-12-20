import { type NextRequest, NextResponse } from "next/server";
import { BaseController } from "@/core/base/BaseController";
import { createCsvDownloadHeaders } from "@/core/utils/CsvExportAdapter";
import type { FinanceService } from "@/modules/finance/application/services/FinanceService";
import {
  qrisWebhookSchema,
  recordTransactionSchema,
  weeklyReportQuerySchema,
} from "@/modules/finance/infrastructure/validators/financeValidators";
import { getAuthenticatedActorFromRequest } from "@/security/AuthContext";
import { isAllowedMutationOrigin } from "@/shared/lib/api/apiCsrf";

export class FinanceController extends BaseController {
  private readonly service: FinanceService;

  public constructor(service: FinanceService) {
    super();
    this.service = service;
  }

  public async recordTransaction(request: NextRequest): Promise<NextResponse> {
    if (!isAllowedMutationOrigin(request)) {
      return this.forbidden("Origin permintaan tidak diizinkan.");
    }

    const actor = await getAuthenticatedActorFromRequest(request);
    const body = await request.json().catch(() => null);
    const parsed = recordTransactionSchema.safeParse(body);
    if (!parsed.success) {
      return this.unprocessableEntity("Validasi transaksi kas gagal.");
    }

    const result = await this.service.record({
      actor,
      payload: parsed.data,
    });
    if (result.isFailure) {
      return this.fail(result.getError());
    }

    return this.created(result.getValue());
  }

  public async getBalances(request: NextRequest): Promise<NextResponse> {
    const actor = await getAuthenticatedActorFromRequest(request);
    const masjidId =
      request.nextUrl.searchParams.get("masjidId") ?? actor?.masjidId ?? "";
    if (!masjidId) {
      return this.badRequest("Parameter masjidId wajib diisi.");
    }

    const result = await this.service.getBalances({
      actor,
      masjidId,
    });
    if (result.isFailure) {
      return this.fail(result.getError());
    }

    return this.ok(result.getValue());
  }

  public async generateWeeklyReport(
    request: NextRequest,
  ): Promise<NextResponse> {
    const actor = await getAuthenticatedActorFromRequest(request);
    const params = Object.fromEntries(request.nextUrl.searchParams.entries());
    const parsed = weeklyReportQuerySchema.safeParse({
      ...params,
      masjidId: params.masjidId ?? actor?.masjidId ?? "",
    });
    if (!parsed.success) {
      return this.unprocessableEntity("Parameter laporan kas tidak valid.");
    }

    const result = await this.service.generateReport({
      actor,
      payload: parsed.data,
    });
    if (result.isFailure) {
      return this.fail(result.getError());
    }

    const report = result.getValue();
    if (parsed.data.format === "csv" && report.csvContent) {
      return new NextResponse(report.csvContent, {
        status: 200,
        headers: createCsvDownloadHeaders(
          `laporan-kas-${parsed.data.masjidId}.csv`,
        ),
      });
    }

    if (parsed.data.format === "html" && report.printableHtml) {
      return new NextResponse(report.printableHtml, {
        status: 200,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "private, no-store",
        },
      });
    }

    return this.ok(report);
  }

  public async handleQrisWebhook(request: NextRequest): Promise<NextResponse> {
    const rawBody = await request.text();
    const signatureHeader =
      request.headers.get("x-webhook-signature") ??
      request.headers.get("x-signature-256");

    let jsonPayload: unknown;
    try {
      jsonPayload = JSON.parse(rawBody);
    } catch {
      return this.badRequest("Payload webhook QRIS bukan JSON valid.");
    }

    const parsed = qrisWebhookSchema.safeParse(jsonPayload);
    if (!parsed.success) {
      return this.unprocessableEntity(
        "Struktur payload webhook QRIS tidak valid.",
      );
    }

    const result = await this.service.processQrisWebhook({
      rawBody,
      signatureHeader,
      ...parsed.data,
    });
    if (result.isFailure) {
      return this.fail(result.getError());
    }

    return this.ok(result.getValue());
  }
}
