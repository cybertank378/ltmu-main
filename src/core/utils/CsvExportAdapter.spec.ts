import { describe, expect, it } from "vitest";
import {
  type CsvColumn,
  createCsvDownloadHeaders,
  escapeCsvCell,
  generateCsvWithUtf8Bom,
  UTF8_BOM,
} from "@/core/utils/CsvExportAdapter";

interface SampleMasjidRow {
  readonly name: string;
  readonly district: string;
  readonly notes: string;
}

describe("CsvExportAdapter", () => {
  it("should prepend UTF-8 BOM and properly quote commas and quotes for Excel compatibility", () => {
    // Arrange
    const columns: readonly CsvColumn<SampleMasjidRow>[] = [
      { header: "Nama Masjid", accessor: (row) => row.name },
      { header: "Kecamatan", accessor: (row) => row.district },
      { header: "Catatan", accessor: (row) => row.notes },
    ];
    const rows: readonly SampleMasjidRow[] = [
      {
        name: "Masjid Raya Al-A'zhom",
        district: "Tangerang",
        notes: 'Dekat "Pusat Pemerintahan", Kota Tangerang',
      },
    ];

    // Act
    const csv = generateCsvWithUtf8Bom(rows, columns);

    // Assert
    expect(csv.startsWith(UTF8_BOM)).toBe(true);
    expect(csv).toContain("Nama Masjid,Kecamatan,Catatan\r\n");
    expect(csv).toContain(
      'Masjid Raya Al-A\'zhom,Tangerang,"Dekat ""Pusat Pemerintahan"", Kota Tangerang"\r\n',
    );
  });

  it("should neutralize formula injection prefixes in CSV cells", () => {
    // Arrange
    const dangerousValues = [
      "=SUM(A1:A5)",
      "+cmd|' /C calc'!A0",
      "-10+20",
      "@HYPERLINK()",
    ];

    // Act
    const escaped = dangerousValues.map((value) => escapeCsvCell(value));

    // Assert
    expect(escaped[0]).toBe("'=SUM(A1:A5)");
    expect(escaped[1]).toBe("'+cmd|' /C calc'!A0");
    expect(escaped[2]).toBe("'-10+20");
    expect(escaped[3]).toBe("'@HYPERLINK()");
  });

  it("should generate safe UTF-8 CSV download headers", () => {
    // Arrange
    const filename = "direktori masjid/2026.csv";

    // Act
    const headers = createCsvDownloadHeaders(filename);

    // Assert
    expect(headers["Content-Type"]).toBe("text/csv; charset=utf-8");
    expect(headers["Content-Disposition"]).toBe(
      'attachment; filename="direktori_masjid_2026.csv"',
    );
    expect(headers["X-Content-Type-Options"]).toBe("nosniff");
  });
});
