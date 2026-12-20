import { describe, expect, it } from "vitest";
import { buildOrgChartMermaid } from "@/sections/organization/utils/buildOrgChartMermaid";

describe("buildOrgChartMermaid", () => {
  it("should return a placeholder flowchart when no active board members exist", () => {
    // Arrange
    const members = [
      {
        id: "m-1",
        name: "Draft Member",
        position: "Ketua",
        division: "Pengurus Harian",
        sortOrder: 0,
        isActive: false,
      },
    ];

    // Act
    const result = buildOrgChartMermaid("PC LTMNU Kota Tangerang", members);

    // Assert
    expect(result.isPlaceholder).toBe(true);
    expect(result.definition).toContain("flowchart TD");
    expect(result.definition).toContain(
      'ORG["PC LTMNU Kota Tangerang"]:::root',
    );
  });

  it("should build hierarchical Mermaid chart grouping leader, executives, and divisions safely", () => {
    // Arrange
    const members = [
      {
        id: "m-1",
        name: 'KH. Ahmad "Fauzi" (M.Ag)',
        position: "Ketua",
        division: "Pengurus Harian",
        sortOrder: 1,
        isActive: true,
      },
      {
        id: "m-2",
        name: "H. Budi Santoso",
        position: "Sekretaris",
        division: "Pengurus Harian",
        sortOrder: 2,
        isActive: true,
      },
      {
        id: "m-3",
        name: "Ust. Hasan Basri",
        position: "Koordinator",
        division: "Bidang Idarah",
        sortOrder: 3,
        isActive: true,
      },
    ];

    // Act
    const result = buildOrgChartMermaid("PC LTMNU Kota Tangerang", members);

    // Assert
    expect(result.isPlaceholder).toBe(false);
    expect(result.definition).toContain("ORG --> LEADER");
    expect(result.definition).toContain("LEADER --> EXEC_0");
    expect(result.definition).toContain("LEADER --> DIV_0");
    expect(result.definition).toContain("DIV_0 --> MEM_0");
    expect(result.definition).not.toContain('KH. Ahmad "Fauzi"');
  });
});
