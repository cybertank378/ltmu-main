import { BaseUseCase } from "@/core/base/BaseUseCase";
import { Result, type ResultError } from "@/core/base/Result";
import {
  type CsvColumn,
  generateCsvWithUtf8Bom,
} from "@/core/utils/CsvExportAdapter";
import { formatDateJakarta } from "@/libs/DateUtils";
import type {
  FinanceLedgerDTO,
  GenerateWeeklyReportInput,
  WeeklyReportDTO,
} from "@/modules/finance/domain/dto/FinanceDTO";
import type { FinanceRepository } from "@/modules/finance/domain/interfaces/FinanceRepository";
import type { AuditLoggerPort } from "@/security/auditLogger";
import type { AuthenticatedActor } from "@/security/Permissions";
import { validateAuthorization } from "@/security/validateAuthorization";

export interface GenerateWeeklyReportCommand {
  readonly actor: AuthenticatedActor | null;
  readonly payload: GenerateWeeklyReportInput;
}

const REPORT_CSV_COLUMNS: readonly CsvColumn<FinanceLedgerDTO>[] = [
  {
    header: "Tanggal",
    accessor: (row) => formatDateJakarta(row.transactionDate),
  },
  { header: "Dompet Kas", accessor: (row) => row.walletType },
  {
    header: "Jenis",
    accessor: (row) => (row.type === "IN" ? "Masuk" : "Keluar"),
  },
  { header: "Kategori", accessor: (row) => row.category },
  { header: "Keterangan", accessor: (row) => row.description ?? "-" },
  { header: "Nominal (IDR)", accessor: (row) => row.amount },
];

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderPrintableMadingHtml(report: {
  readonly masjidId: string;
  readonly periodStart: string;
  readonly periodEnd: string;
  readonly totalIn: number;
  readonly totalOut: number;
  readonly netChange: number;
  readonly entries: readonly FinanceLedgerDTO[];
}): string {
  const rowsHtml = report.entries
    .map(
      (entry) =>
        `<tr><td>${escapeHtml(formatDateJakarta(entry.transactionDate))}</td><td>${escapeHtml(entry.walletType)}</td><td>${entry.type === "IN" ? "Pemasukan" : "Pengeluaran"}</td><td>${escapeHtml(entry.category)}</td><td style="text-align:right">Rp ${entry.amount.toLocaleString("id-ID")}</td></tr>`,
    )
    .join("");

  return `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>Laporan Transparansi Kas Masjid</title><style>body{font-family:sans-serif;padding:24px;color:#0f172a}table{width:100%;border-collapse:collapse;margin-top:16px}th,td{border:1px solid #cbd5e1;padding:8px;font-size:13px}th{background:#064e3b;color:#fff;text-align:left}</style></head><body><h1>Laporan Transparansi Kas Masjid</h1><p>Periode: ${escapeHtml(formatDateJakarta(report.periodStart))} s.d. ${escapeHtml(formatDateJakarta(report.periodEnd))}</p><p>Total Pemasukan: <strong>Rp ${report.totalIn.toLocaleString("id-ID")}</strong> | Total Pengeluaran: <strong>Rp ${report.totalOut.toLocaleString("id-ID")}</strong> | Selisih Bersih: <strong>Rp ${report.netChange.toLocaleString("id-ID")}</strong></p><table><thead><tr><th>Tanggal</th><th>Dompet</th><th>Jenis</th><th>Kategori</th><th>Nominal</th></tr></thead><tbody>${rowsHtml}</tbody></table></body></html>`;
}

export class GenerateWeeklyReportUseCase extends BaseUseCase<
  GenerateWeeklyReportCommand,
  WeeklyReportDTO
> {
  private readonly repository: FinanceRepository;
  private readonly auditLogger: AuditLoggerPort;

  public constructor(
    repository: FinanceRepository,
    auditLogger: AuditLoggerPort,
  ) {
    super();
    this.repository = repository;
    this.auditLogger = auditLogger;
  }

  public async execute(
    input: GenerateWeeklyReportCommand,
  ): Promise<Result<WeeklyReportDTO, ResultError>> {
    const auth = validateAuthorization(input.actor, "finance:export", {
      targetMasjidId: input.payload.masjidId,
    });
    if (auth.isFailure || !input.actor) {
      return Result.fail(
        auth.isFailure
          ? auth.getError()
          : { code: "UNAUTHORIZED", statusCode: 401, message: "Unauthorized." },
      );
    }

    const start = new Date(input.payload.periodStart);
    const end = new Date(input.payload.periodEnd);
    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime()) ||
      start.getTime() > end.getTime()
    ) {
      return Result.fail({
        code: "VALIDATION_ERROR",
        statusCode: 422,
        message: "Rentang tanggal laporan tidak valid.",
      });
    }

    const entries = await this.repository.listEntriesByPeriod(
      input.payload.masjidId,
      start,
      end,
    );

    const totalIn = entries
      .filter((entry) => entry.type === "IN")
      .reduce((sum, entry) => sum + entry.amount, 0);
    const totalOut = entries
      .filter((entry) => entry.type === "OUT")
      .reduce((sum, entry) => sum + entry.amount, 0);
    const netChange = totalIn - totalOut;

    const baseReport = {
      masjidId: input.payload.masjidId,
      periodStart: start.toISOString(),
      periodEnd: end.toISOString(),
      totalIn,
      totalOut,
      netChange,
      entries,
    };

    await this.auditLogger.record({
      actorUserId: input.actor.userId,
      masjidId: input.payload.masjidId,
      action: "FINANCE_REPORT_EXPORTED",
      resource: "FinanceLedger",
      ipAddress: input.actor.ipAddress,
      metadata: {
        format: input.payload.format,
        periodStart: baseReport.periodStart,
        periodEnd: baseReport.periodEnd,
        entryCount: entries.length,
      },
    });

    return Result.ok({
      ...baseReport,
      ...(input.payload.format === "csv"
        ? { csvContent: generateCsvWithUtf8Bom(entries, REPORT_CSV_COLUMNS) }
        : {}),
      ...(input.payload.format === "html"
        ? { printableHtml: renderPrintableMadingHtml(baseReport) }
        : {}),
    });
  }
}
