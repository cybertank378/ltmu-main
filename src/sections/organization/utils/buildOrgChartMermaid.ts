export interface OrgChartMemberInput {
  readonly id: string;
  readonly name: string;
  readonly position: string;
  readonly division: string;
  readonly sortOrder: number;
  readonly isActive: boolean;
}

function sanitizeMermaidLabel(raw: string): string {
  return raw
    .replace(/["`<>[\]{}()#;\\]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function isCoreExecutiveDivision(division: string): boolean {
  const normalized = division.toLowerCase();
  return (
    normalized.includes("harian") ||
    normalized.includes("inti") ||
    normalized.includes("pimpinan") ||
    normalized.includes("ketua")
  );
}

function isTopLeaderPosition(position: string): boolean {
  const normalized = position.toLowerCase();
  return (
    normalized.startsWith("ketua") &&
    !normalized.includes("wakil") &&
    !normalized.includes("bidang")
  );
}

export function buildOrgChartMermaid(
  organizationName: string,
  members: readonly OrgChartMemberInput[],
): { readonly definition: string; readonly isPlaceholder: boolean } {
  const safeOrgName =
    sanitizeMermaidLabel(organizationName) || "PC LTMNU Kota Tangerang";
  const activeMembers = [...members]
    .filter((m) => m.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const classDefs = [
    "  classDef root fill:#064e3b,stroke:#022c22,color:#ffffff,stroke-width:2px,font-weight:bold;",
    "  classDef leader fill:#fef3c7,stroke:#d97706,color:#451a03,stroke-width:2px,font-weight:bold;",
    "  classDef executive fill:#ecfdf5,stroke:#059669,color:#064e3b,stroke-width:1.5px;",
    "  classDef division fill:#047857,stroke:#065f46,color:#ffffff,stroke-width:1.5px,font-weight:bold;",
    "  classDef member fill:#ffffff,stroke:#cbd5e1,color:#0f172a,stroke-width:1px;",
  ];

  if (activeMembers.length === 0) {
    const lines = [
      "flowchart TD",
      `  ORG["${safeOrgName}"]:::root`,
      '  KETUA["Ketua"]:::leader',
      '  SEK["Sekretaris"]:::executive',
      '  BEND["Bendahara"]:::executive',
      '  DIV_IDARAH["Bidang Idarah"]:::division',
      '  DIV_IMARAH["Bidang Imarah"]:::division',
      '  DIV_RIAYAH["Bidang Riayah"]:::division',
      "  ORG --> KETUA",
      "  KETUA --> SEK",
      "  KETUA --> BEND",
      "  KETUA --> DIV_IDARAH",
      "  KETUA --> DIV_IMARAH",
      "  KETUA --> DIV_RIAYAH",
      ...classDefs,
    ];
    return { definition: lines.join("\n"), isPlaceholder: true };
  }

  const lines: string[] = ["flowchart TD", `  ORG["${safeOrgName}"]:::root`];

  const topLeader = activeMembers.find((m) => isTopLeaderPosition(m.position));
  const coreExecutives = activeMembers.filter(
    (m) =>
      m.id !== topLeader?.id &&
      (isCoreExecutiveDivision(m.division) ||
        m.position.toLowerCase().includes("sekretaris") ||
        m.position.toLowerCase().includes("bendahara") ||
        m.position.toLowerCase().includes("wakil ketua")),
  );
  const coreIds = new Set<string>([
    ...(topLeader ? [topLeader.id] : []),
    ...coreExecutives.map((m) => m.id),
  ]);

  let anchorNodeId = "ORG";
  if (topLeader) {
    const leaderLabel = `${sanitizeMermaidLabel(topLeader.position)}<br/>${sanitizeMermaidLabel(topLeader.name)}`;
    lines.push(`  LEADER["${leaderLabel}"]:::leader`);
    lines.push("  ORG --> LEADER");
    anchorNodeId = "LEADER";
  }

  coreExecutives.forEach((exec, idx) => {
    const nodeId = `EXEC_${idx}`;
    const label = `${sanitizeMermaidLabel(exec.position)}<br/>${sanitizeMermaidLabel(exec.name)}`;
    lines.push(`  ${nodeId}["${label}"]:::executive`);
    lines.push(`  ${anchorNodeId} --> ${nodeId}`);
  });

  const divisionMembers = activeMembers.filter((m) => !coreIds.has(m.id));
  const groupedByDivision = new Map<string, OrgChartMemberInput[]>();
  for (const member of divisionMembers) {
    const divKey = member.division.trim() || "Bidang Umum";
    const existing = groupedByDivision.get(divKey) ?? [];
    existing.push(member);
    groupedByDivision.set(divKey, existing);
  }

  let divisionIndex = 0;
  let memberIndex = 0;
  for (const [divisionName, list] of groupedByDivision.entries()) {
    const divNodeId = `DIV_${divisionIndex}`;
    divisionIndex += 1;
    lines.push(
      `  ${divNodeId}["${sanitizeMermaidLabel(divisionName)}"]:::division`,
    );
    lines.push(`  ${anchorNodeId} --> ${divNodeId}`);

    for (const member of list) {
      const memNodeId = `MEM_${memberIndex}`;
      memberIndex += 1;
      const label = `${sanitizeMermaidLabel(member.position)}<br/>${sanitizeMermaidLabel(member.name)}`;
      lines.push(`  ${memNodeId}["${label}"]:::member`);
      lines.push(`  ${divNodeId} --> ${memNodeId}`);
    }
  }

  lines.push(...classDefs);
  return { definition: lines.join("\n"), isPlaceholder: false };
}
