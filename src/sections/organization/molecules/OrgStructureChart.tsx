"use client";

import { PrimeReactProvider } from "primereact/config";
import { OrganizationChart, type TreeNode } from "primereact/organizationchart";
import type { BoardMemberRecord } from "@/modules/organization/domain/interfaces/BoardMemberInterfaces";

export interface OrgStructureChartProps {
  readonly organizationName?: string;
  readonly periodLabel?: string;
  readonly boardMembers: readonly BoardMemberRecord[];
  readonly subtitle?: string;
}

interface DivisionConfig {
  readonly code: "B1" | "B2" | "B3" | "B4";
  readonly title: string;
  readonly matchKeywords: readonly string[];
}

interface OrgChartNodeData {
  readonly kind: "pembina" | "ketua" | "role" | "division";
  readonly title: string;
  readonly subtitle?: string;
  readonly code?: "B1" | "B2" | "B3" | "B4";
  readonly members: readonly BoardMemberRecord[];
}

interface OrgTreeNode extends TreeNode {
  readonly key: string;
  readonly data: OrgChartNodeData;
  readonly children?: OrgTreeNode[];
}

const DIVISIONS: readonly DivisionConfig[] = [
  {
    code: "B1",
    title: "TATA KELOLA, DATA DAN DIGITALISASI MASJID",
    matchKeywords: ["b1", "tata kelola", "data", "digitalisasi", "idarah"],
  },
  {
    code: "B2",
    title: "DAKWAH, PENDIDIKAN DAN MODERASI MASJID",
    matchKeywords: [
      "b2",
      "dakwah",
      "pendidikan",
      "moderasi",
      "kaderisasi",
      "imarah",
    ],
  },
  {
    code: "B3",
    title: "SARANA PRASARANA, KESEHATAN DAN LINGKUNGAN MASJID",
    matchKeywords: [
      "b3",
      "sarana",
      "prasarana",
      "kesehatan",
      "lingkungan",
      "sanitasi",
      "riayah",
    ],
  },
  {
    code: "B4",
    title: "PEMBERDAYAAN JAMAAH, PEREMPUAN, EKONOMI DAN KEMITRAAN MASJID",
    matchKeywords: [
      "b4",
      "pemberdayaan",
      "jamaah",
      "perempuan",
      "ekonomi",
      "kemitraan",
      "umkm",
    ],
  },
];

function normalize(value: string): string {
  return value.trim().toLowerCase();
}

function formatNames(members: readonly BoardMemberRecord[]): string {
  if (members.length === 0) {
    return "Belum ditetapkan";
  }
  return members.map((m) => m.name).join(" • ");
}

function buildOrgTree(
  boardMembers: readonly BoardMemberRecord[],
): OrgTreeNode[] {
  const activeMembers = [...boardMembers]
    .filter((m) => m.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const usedIds = new Set<string>();
  const claim = (
    predicate: (pos: string, div: string) => boolean,
  ): readonly BoardMemberRecord[] => {
    const matched = activeMembers.filter(
      (m) =>
        !usedIds.has(m.id) &&
        predicate(normalize(m.position), normalize(m.division)),
    );
    for (const item of matched) {
      usedIds.add(item.id);
    }
    return matched;
  };

  const ketua = claim((pos) => pos.includes("ketua") && !pos.includes("wakil"));
  const wakilKetua = claim(
    (pos) => pos.includes("wakil") && pos.includes("ketua"),
  );
  const sekretaris = claim(
    (pos) => pos.includes("sekretaris") && !pos.includes("wakil"),
  );
  const wakilSekretaris = claim(
    (pos) => pos.includes("wakil") && pos.includes("sekretaris"),
  );
  const bendahara = claim(
    (pos) => pos.includes("bendahara") && !pos.includes("wakil"),
  );
  const wakilBendahara = claim(
    (pos) => pos.includes("wakil") && pos.includes("bendahara"),
  );

  const remaining = activeMembers.filter((m) => !usedIds.has(m.id));
  const divisionNodes: OrgTreeNode[] = DIVISIONS.map((div) => {
    const matched = remaining.filter((m) => {
      const hay = `${normalize(m.division)} ${normalize(m.position)}`;
      return div.matchKeywords.some((kw) => hay.includes(kw));
    });
    return {
      key: div.code,
      expanded: true,
      data: {
        kind: "division",
        code: div.code,
        title: div.title,
        members: matched,
      },
    };
  });

  return [
    {
      key: "pembina",
      expanded: true,
      data: {
        kind: "pembina",
        title: "PCNU KOTA TANGERANG",
        subtitle: "Garis Pembinaan",
        members: [],
      },
      children: [
        {
          key: "ketua",
          expanded: true,
          data: {
            kind: "ketua",
            title: "KETUA LTMNU KOTA TANGERANG",
            members: ketua,
          },
          children: [
            {
              key: "wakil-ketua",
              expanded: true,
              data: {
                kind: "role",
                title: "WAKIL KETUA",
                members: wakilKetua,
              },
              children: divisionNodes,
            },
            {
              key: "sekretaris",
              expanded: true,
              data: {
                kind: "role",
                title: "SEKRETARIS",
                members: sekretaris,
              },
              children: [
                {
                  key: "wakil-sekretaris",
                  expanded: true,
                  data: {
                    kind: "role",
                    title: "WAKIL SEKRETARIS",
                    members: wakilSekretaris,
                  },
                },
              ],
            },
            {
              key: "bendahara",
              expanded: true,
              data: {
                kind: "role",
                title: "BENDAHARA",
                members: bendahara,
              },
              children: [
                {
                  key: "wakil-bendahara",
                  expanded: true,
                  data: {
                    kind: "role",
                    title: "WAKIL BENDAHARA",
                    members: wakilBendahara,
                  },
                },
              ],
            },
          ],
        },
      ],
    },
  ];
}

function renderOrgNode(node: TreeNode) {
  const data = node.data as OrgChartNodeData;

  if (data.kind === "pembina") {
    return (
      <div className="rounded-full border-2 border-[#c9a227] bg-gradient-to-r from-[#0a472c] via-[#0f5c3a] to-[#157a4e] px-7 py-2.5 text-center shadow-md">
        <p className="text-sm font-extrabold tracking-wider whitespace-nowrap text-white uppercase">
          {data.title}
        </p>
        {data.subtitle ? (
          <p className="text-[11px] italic text-[#f3d87a]">{data.subtitle}</p>
        ) : null}
      </div>
    );
  }

  if (data.kind === "ketua") {
    return (
      <div className="w-80 overflow-hidden rounded-2xl border-2 border-[#c9a227] bg-gradient-to-b from-[#0a472c] via-[#0f5c3a] to-[#157a4e] p-1 shadow-lg">
        <div className="rounded-xl border border-[#d4af37]/40 px-5 py-3 text-center">
          <p className="text-[11px] font-extrabold tracking-widest text-[#f3d87a] uppercase">
            {data.title}
          </p>
          <p
            className={`mt-1.5 text-sm font-extrabold text-white ${
              data.members.length === 0 ? "italic text-emerald-100/75" : ""
            }`}
          >
            {formatNames(data.members)}
          </p>
        </div>
      </div>
    );
  }

  if (data.kind === "division") {
    return (
      <article className="flex h-full w-56 flex-col overflow-hidden rounded-xl border border-emerald-200 bg-[#f4f7f2] text-left shadow-sm">
        <div className="flex flex-col items-center gap-1.5 border-b-2 border-[#c9a227] bg-gradient-to-b from-[#0a472c] via-[#0f5c3a] to-[#157a4e] px-3 py-3 text-center">
          <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#f3d87a] bg-gradient-to-b from-[#d4af37] to-[#c9a227] text-xs font-extrabold text-[#0a472c] shadow-sm">
            {data.code}
          </span>
          <h3 className="text-[11px] font-extrabold leading-snug tracking-wide text-white uppercase">
            {data.title}
          </h3>
        </div>
        <div className="flex flex-1 flex-col p-3">
          <div className="flex-1 rounded-lg border border-emerald-200/80 bg-white p-2.5">
            {data.members.length === 0 ? (
              <p className="text-center text-[11px] italic text-slate-400">
                Belum ada pengurus terdaftar
              </p>
            ) : (
              <ul className="space-y-1.5">
                {data.members.map((member) => (
                  <li
                    key={member.id}
                    className="border-b border-slate-100 pb-1.5 text-center text-[11px] last:border-b-0 last:pb-0"
                  >
                    <p className="font-bold leading-tight text-slate-900">
                      {member.name}
                    </p>
                    <p className="text-[10px] text-emerald-800/80">
                      {member.position}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </article>
    );
  }

  return (
    <div className="flex h-full w-60 flex-col overflow-hidden rounded-xl border border-emerald-200 bg-[#f4f7f2] shadow-sm">
      <div className="border-b-2 border-[#c9a227] bg-gradient-to-r from-[#0a472c] via-[#0f5c3a] to-[#157a4e] px-3 py-2 text-center">
        <p className="text-xs font-extrabold tracking-wide text-white uppercase">
          {data.title}
        </p>
      </div>
      <div className="flex flex-1 flex-col justify-center p-2.5">
        <div className="rounded-lg border border-emerald-200/80 bg-white px-3 py-2.5 text-center">
          {data.members.length === 0 ? (
            <p className="text-xs italic text-slate-400">Belum ditetapkan</p>
          ) : (
            <ul className="space-y-1">
              {data.members.map((member) => (
                <li
                  key={member.id}
                  className="text-xs font-bold leading-snug text-slate-900"
                >
                  {member.name}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export function OrgStructureChart({
  organizationName = "LTMNU KOTA TANGERANG",
  periodLabel = "Masa Khidmat 2026–2031",
  boardMembers,
  subtitle,
}: OrgStructureChartProps) {
  const treeData = buildOrgTree(boardMembers);
  const activeCount = boardMembers.filter((m) => m.isActive).length;

  return (
    <section
      aria-labelledby="org-structure-chart-heading"
      className="overflow-hidden rounded-2xl border border-emerald-200 bg-white shadow-sm"
    >
      {/* Header Banner */}
      <div className="border-b-4 border-[#c9a227] bg-gradient-to-r from-[#0a472c] via-[#0f5c3a] to-[#157a4e] px-5 py-5 text-center text-white sm:px-8">
        <p className="text-[11px] font-bold tracking-[0.2em] text-[#f3d87a] uppercase">
          Bagan Kepengurusan Resmi
        </p>
        <h2
          id="org-structure-chart-heading"
          className="mt-1 text-lg font-extrabold tracking-wide uppercase sm:text-2xl"
        >
          STRUKTUR ORGANISASI {organizationName.toUpperCase()}
        </h2>
        <p className="mt-1 inline-flex items-center rounded-full border border-[#d4af37]/60 bg-white/10 px-3.5 py-0.5 text-xs font-semibold text-[#f8e7a8]">
          {periodLabel}
        </p>
        {subtitle ? (
          <p className="mt-2 text-xs text-emerald-100/90">{subtitle}</p>
        ) : null}
      </div>

      {/* PrimeReact v11 OrganizationChart Canvas */}
      <div className="overflow-x-auto bg-gradient-to-b from-[#f4f7f2] to-white px-4 py-8">
        <div className="mx-auto flex min-w-max justify-center">
          <PrimeReactProvider
            unstyled
            license={process.env.NEXT_PUBLIC_PRIMEUI_LICENSE}
          >
            <OrganizationChart.Root
              value={treeData}
              pt={{
                root: { className: "bg-transparent" },
              }}
            >
              <OrganizationChart.Nodes
                pt={{
                  root: {
                    className: [
                      "m-0 flex list-none flex-col items-center p-0",
                      "[&>li]:pt-0 [&>li]:before:hidden [&>li]:after:hidden",
                      "[&_ul]:relative [&_ul]:m-0 [&_ul]:flex [&_ul]:list-none [&_ul]:items-start [&_ul]:justify-center [&_ul]:p-0 [&_ul]:pt-6",
                      "[&_ul]:before:absolute [&_ul]:before:top-0 [&_ul]:before:left-1/2 [&_ul]:before:h-6 [&_ul]:before:w-0.5 [&_ul]:before:-translate-x-1/2 [&_ul]:before:bg-[#0f5c3a] [&_ul]:before:content-['']",
                    ].join(" "),
                  },
                }}
              >
                {({ node }) => (
                  <OrganizationChart.Node
                    uKey={node.key ?? ""}
                    pt={{
                      root: {
                        className: [
                          "relative flex flex-col items-center px-2 pt-6 align-top",
                          // Left horizontal arm connecting to previous sibling
                          "before:absolute before:top-0 before:right-1/2 before:h-6 before:w-1/2 before:border-t-2 before:border-[#0f5c3a] before:content-['']",
                          // Right horizontal arm + centered 2px vertical stem down to this node
                          "after:absolute after:top-0 after:left-1/2 after:-ml-px after:h-6 after:w-1/2 after:border-t-2 after:border-l-2 after:border-[#0f5c3a] after:content-['']",
                          // Trim outer horizontal edges on first/last sibling
                          "first:before:border-t-0 last:after:border-t-0",
                          // Only child draws only the centered vertical stem
                          "only:before:hidden only:after:w-0 only:after:border-t-0",
                        ].join(" "),
                      },
                    }}
                  >
                    <OrganizationChart.Content
                      pt={{
                        root: {
                          className: "relative z-10 inline-flex justify-center",
                        },
                      }}
                    >
                      {renderOrgNode(node)}
                    </OrganizationChart.Content>
                  </OrganizationChart.Node>
                )}
              </OrganizationChart.Nodes>
            </OrganizationChart.Root>
          </PrimeReactProvider>
        </div>
      </div>

      {activeCount === 0 ? (
        <div className="border-t border-amber-200 bg-amber-50/80 px-5 py-2.5 text-center text-xs font-medium text-amber-900">
          Tambahkan pengurus aktif pada panel{" "}
          <strong>Struktur Kepengurusan</strong> agar seluruh nama otomatis
          mengisi bagan ini.
        </div>
      ) : null}
    </section>
  );
}
