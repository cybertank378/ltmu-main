export interface CsvColumn<TRow> {
  readonly header: string;
  readonly accessor: (
    row: TRow,
  ) => string | number | boolean | null | undefined;
}

export const UTF8_BOM = "\uFEFF";

const FORMULA_TRIGGER_REGEX = /^[=+\-@\t\r]/;

function sanitizeCsvFormula(value: string): string {
  if (FORMULA_TRIGGER_REGEX.test(value)) {
    return `'${value}`;
  }
  return value;
}

export function escapeCsvCell(
  rawValue: string | number | boolean | null | undefined,
): string {
  if (rawValue === null || rawValue === undefined) {
    return "";
  }

  const stringValue = sanitizeCsvFormula(String(rawValue));
  const needsQuotes = /[",\r\n]/.test(stringValue);
  if (!needsQuotes) {
    return stringValue;
  }

  return `"${stringValue.replace(/"/g, '""')}"`;
}

export function generateCsvWithUtf8Bom<TRow>(
  rows: readonly TRow[],
  columns: readonly CsvColumn<TRow>[],
): string {
  const headerLine = columns
    .map((column) => escapeCsvCell(column.header))
    .join(",");

  const dataLines = rows.map((row) =>
    columns.map((column) => escapeCsvCell(column.accessor(row))).join(","),
  );

  return `${UTF8_BOM}${[headerLine, ...dataLines].join("\r\n")}\r\n`;
}

export function createCsvDownloadHeaders(
  filename: string,
): Record<string, string> {
  const safeFilename = filename.replace(/[^a-zA-Z0-9._-]/g, "_");
  return {
    "Content-Type": "text/csv; charset=utf-8",
    "Content-Disposition": `attachment; filename="${safeFilename}"`,
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  };
}
