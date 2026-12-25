"use client";

import { Minus, Plus, RotateCcw } from "lucide-react";
import { PrimeReactProvider } from "primereact/config";
import { OrganizationChart, type TreeNode } from "primereact/organizationchart";
import { useEffect, useRef, useState } from "react";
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

interface DivisionData {
  readonly code: "B1" | "B2" | "B3" | "B4";
  readonly title: string;
  readonly members: readonly BoardMemberRecord[];
}

interface OrgChartNodeData {
  readonly kind: "pembina" | "ketua" | "role";
  readonly title: string;
  readonly subtitle?: string;
  readonly members: readonly BoardMemberRecord[];
}

interface OrgTreeNode extends TreeNode {
  readonly key: string;
  readonly data: OrgChartNodeData;
  readonly children?: OrgTreeNode[];
}

const MIN_ZOOM = 0.5;
const MAX_ZOOM = 1.5;
const ZOOM_STEP = 0.1;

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

function clampZoom(value: number): number {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Number(value.toFixed(2))));
}

function buildOrgData(boardMembers: readonly BoardMemberRecord[]): {
  readonly upperTree: OrgTreeNode[];
  readonly divisions: readonly DivisionData[];
} {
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

  const wakilKetua = claim(
    (pos) =>
      pos.includes("wakil") && pos.includes("ketua") && !pos.includes("bidang"),
  );
  const ketua = claim(
    (pos) =>
      pos.includes("ketua") &&
      !pos.includes("wakil") &&
      !pos.includes("bidang") &&
      !pos.includes("koordinator"),
  );
  const wakilSekretaris = claim(
    (pos) =>
      pos.includes("wakil") &&
      pos.includes("sekretaris") &&
      !pos.includes("bidang"),
  );
  const sekretaris = claim(
    (pos) =>
      pos.includes("sekretaris") &&
      !pos.includes("wakil") &&
      !pos.includes("bidang"),
  );
  const wakilBendahara = claim(
    (pos) =>
      pos.includes("wakil") &&
      pos.includes("bendahara") &&
      !pos.includes("bidang"),
  );
  const bendahara = claim(
    (pos) =>
      pos.includes("bendahara") &&
      !pos.includes("wakil") &&
      !pos.includes("bidang"),
  );

  const remaining = activeMembers.filter((m) => !usedIds.has(m.id));
  const divisions: DivisionData[] = DIVISIONS.map((div) => {
    const matched = remaining.filter((m) => {
      const hay = `${normalize(m.division)} ${normalize(m.position)}`;
      return div.matchKeywords.some((kw) => hay.includes(kw));
    });
    return {
      code: div.code,
      title: div.title,
      members: matched,
    };
  });

  const upperTree: OrgTreeNode[] = [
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

  return { upperTree, divisions };
}

function renderOrgNode(node: TreeNode) {
  const data = node.data as OrgChartNodeData;

  if (data.kind === "pembina") {
    return (
      <div className="rounded-full border-2 border-[#c9a227] bg-gradient-to-r from-[#0a472c] via-[#0f5c3a] to-[#157a4e] px-6 py-2 text-center shadow-md">
        <p className="text-xs font-extrabold tracking-wider whitespace-nowrap text-white uppercase sm:text-sm">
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
      <div className="w-72 overflow-hidden rounded-2xl border-2 border-[#c9a227] bg-gradient-to-b from-[#0a472c] via-[#0f5c3a] to-[#157a4e] p-1 shadow-lg sm:w-80">
        <div className="rounded-xl border border-[#d4af37]/40 px-4 py-2.5 text-center">
          <p className="text-[11px] font-extrabold tracking-widest text-[#f3d87a] uppercase">
            {data.title}
          </p>
          {data.members.length === 0 ? (
            <p className="mt-1 text-xs italic text-emerald-100/75">
              Belum ditetapkan
            </p>
          ) : (
            <div className="mt-1 space-y-0.5">
              {data.members.map((member) => (
                <p
                  key={member.id}
                  className="text-sm font-extrabold leading-snug text-white"
                >
                  {member.name}
                </p>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex w-52 flex-col overflow-hidden rounded-xl border border-emerald-200 bg-[#f4f7f2] shadow-sm">
      <div className="border-b-2 border-[#c9a227] bg-gradient-to-r from-[#0a472c] via-[#0f5c3a] to-[#157a4e] px-3 py-2 text-center">
        <p className="text-[11px] font-extrabold tracking-wide text-white uppercase">
          {data.title}
        </p>
      </div>
      <div className="flex min-h-[3.5rem] flex-1 items-center justify-center p-2">
        <div className="w-full rounded-lg border border-emerald-200/80 bg-white px-2.5 py-2 text-center">
          {data.members.length === 0 ? (
            <p className="text-[11px] italic text-slate-400">
              Belum ditetapkan
            </p>
          ) : (
            <div className="space-y-1">
              {data.members.map((member) => (
                <p
                  key={member.id}
                  className="text-xs font-bold leading-snug text-slate-900"
                >
                  {member.name}
                </p>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function DivisionCard({ division }: { readonly division: DivisionData }) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-xl border border-emerald-200 bg-[#f4f7f2] shadow-sm">
      <div className="flex min-h-[5.75rem] flex-col items-center justify-center gap-1.5 border-b-2 border-[#c9a227] bg-gradient-to-b from-[#0a472c] via-[#0f5c3a] to-[#157a4e] px-3 py-3 text-center">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-[#f3d87a] bg-gradient-to-b from-[#d4af37] to-[#c9a227] text-xs font-extrabold text-[#0a472c] shadow-sm">
          {division.code}
        </span>
        <h3 className="text-[11px] font-extrabold leading-snug tracking-wide text-white uppercase">
          {division.title}
        </h3>
      </div>
      <div className="flex flex-1 flex-col p-2.5">
        <div className="flex flex-1 flex-col justify-center rounded-lg border border-emerald-200/80 bg-white px-2.5 py-2.5">
          {division.members.length === 0 ? (
            <p className="text-center text-[11px] italic text-slate-400">
              Belum ada pengurus terdaftar
            </p>
          ) : (
            <div className="space-y-1.5">
              {division.members.map((member) => (
                <div
                  key={member.id}
                  className="border-b border-slate-100 pb-1.5 text-center last:border-b-0 last:pb-0"
                >
                  <p className="text-xs font-bold leading-tight text-slate-900">
                    {member.name}
                  </p>
                  <p className="mt-0.5 text-[10px] text-emerald-800/80">
                    {member.position}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

export function OrgStructureChart({
  organizationName = "LTMNU KOTA TANGERANG",
  periodLabel = "Masa Khidmat 2026–2031",
  boardMembers,
  subtitle,
}: OrgStructureChartProps) {
  const { upperTree, divisions } = buildOrgData(boardMembers);
  const activeCount = boardMembers.filter((m) => m.isActive).length;

  const viewportRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);
  const [fitZoom, setFitZoom] = useState(1);
  const [naturalSize, setNaturalSize] = useState<{
    readonly width: number;
    readonly height: number;
  } | null>(null);
  const userAdjustedRef = useRef(false);

  useEffect(() => {
    const viewport = viewportRef.current;
    const content = contentRef.current;
    if (!viewport || !content) return;

    const measure = () => {
      const contentWidth = content.scrollWidth;
      const contentHeight = content.scrollHeight;
      const availableWidth = Math.max(viewport.clientWidth - 24, 240);
      const maxInitialHeight = Math.max(
        Math.min(window.innerHeight * 0.62, 540),
        340,
      );

      if (contentWidth <= 0 || contentHeight <= 0) return;

      const widthRatio = availableWidth / contentWidth;
      const heightRatio = maxInitialHeight / contentHeight;
      const nextFit = clampZoom(Math.min(1, widthRatio, heightRatio));

      setNaturalSize({ width: contentWidth, height: contentHeight });
      setFitZoom(nextFit);

      if (!userAdjustedRef.current) {
        setZoom(nextFit);
      }
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    observer.observe(content);

    return () => observer.disconnect();
  }, []);

  const handleZoomOut = () => {
    userAdjustedRef.current = true;
    setZoom((prev) => clampZoom(prev - ZOOM_STEP));
  };

  const handleZoomIn = () => {
    userAdjustedRef.current = true;
    setZoom((prev) => clampZoom(prev + ZOOM_STEP));
  };

  const handleFitReset = () => {
    userAdjustedRef.current = false;
    setZoom(fitZoom);
  };

  return (
    <section
      aria-labelledby="org-structure-chart-heading"
      className="mx-auto w-full max-w-5xl overflow-hidden rounded-2xl border border-emerald-200 bg-white shadow-sm"
    >
      {/* Header Banner */}
      <div className="border-b-4 border-[#c9a227] bg-gradient-to-r from-[#0a472c] via-[#0f5c3a] to-[#157a4e] px-5 py-4 text-center text-white sm:px-8">
        <p className="text-[10px] font-bold tracking-[0.2em] text-[#f3d87a] uppercase sm:text-[11px]">
          Bagan Kepengurusan Resmi
        </p>
        <h2
          id="org-structure-chart-heading"
          className="mt-1 text-base font-extrabold tracking-wide uppercase sm:text-xl"
        >
          STRUKTUR ORGANISASI {organizationName.toUpperCase()}
        </h2>
        <p className="mt-1.5 inline-flex items-center rounded-full border border-[#d4af37]/60 bg-white/10 px-3 py-0.5 text-[11px] font-semibold text-[#f8e7a8]">
          {periodLabel}
        </p>
        {subtitle ? (
          <p className="mt-1.5 text-xs text-emerald-100/90">{subtitle}</p>
        ) : null}
      </div>

      {/* Compact Zoom Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-100 bg-[#f4f7f2] px-4 py-2">
        <p className="text-[11px] font-medium text-emerald-900/80">
          Gunakan kontrol zoom untuk memperbesar atau menyesuaikan bagan.
        </p>
        <div className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-white p-1 shadow-xs">
          <button
            type="button"
            onClick={handleZoomOut}
            disabled={zoom <= MIN_ZOOM}
            aria-label="Perkecil bagan"
            title="Perkecil"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[#0f5c3a] transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span
            aria-live="polite"
            className="min-w-[3.25rem] text-center text-xs font-bold tabular-nums text-slate-700"
          >
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={handleZoomIn}
            disabled={zoom >= MAX_ZOOM}
            aria-label="Perbesar bagan"
            title="Perbesar"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[#0f5c3a] transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
          <div className="mx-0.5 h-4 w-px bg-emerald-200" />
          <button
            type="button"
            onClick={handleFitReset}
            aria-label="Sesuaikan ukuran bagan"
            title="Sesuaikan layar"
            className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md px-2 text-[11px] font-semibold text-[#0f5c3a] transition hover:bg-emerald-50"
          >
            <RotateCcw className="h-3 w-3" />
            Fit
          </button>
        </div>
      </div>

      {/* Compact Scrollable & Zoomable Viewport */}
      <div
        ref={viewportRef}
        className="max-h-[70vh] overflow-auto bg-gradient-to-b from-[#f4f7f2] to-white p-3 sm:p-4"
      >
        <div
          className="mx-auto flex justify-center"
          style={
            naturalSize
              ? {
                  width: Math.ceil(naturalSize.width * zoom),
                  height: Math.ceil(naturalSize.height * zoom),
                }
              : undefined
          }
        >
          <div
            ref={contentRef}
            className="w-[920px] shrink-0 px-2 py-2"
            style={{
              transform: `scale(${zoom})`,
              transformOrigin: "top center",
            }}
          >
            {/* Upper Tier: PrimeReact v11 OrganizationChart */}
            <div className="flex justify-center">
              <PrimeReactProvider
                unstyled
                license={process.env.NEXT_PUBLIC_PRIMEUI_LICENSE}
              >
                <OrganizationChart.Root
                  value={upperTree}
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
                          "[&_ul]:relative [&_ul]:m-0 [&_ul]:flex [&_ul]:list-none [&_ul]:items-start [&_ul]:justify-center [&_ul]:p-0 [&_ul]:pt-5",
                          "[&_ul]:before:absolute [&_ul]:before:top-0 [&_ul]:before:left-1/2 [&_ul]:before:h-5 [&_ul]:before:w-0.5 [&_ul]:before:-translate-x-1/2 [&_ul]:before:bg-[#0f5c3a] [&_ul]:before:content-['']",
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
                              "relative flex flex-col items-center px-2.5 pt-5 align-top",
                              "before:absolute before:top-0 before:right-1/2 before:h-5 before:w-1/2 before:border-t-2 before:border-[#0f5c3a] before:content-['']",
                              "after:absolute after:top-0 after:left-1/2 after:-ml-px after:h-5 after:w-1/2 after:border-t-2 after:border-l-2 after:border-[#0f5c3a] after:content-['']",
                              "first:before:border-t-0 last:after:border-t-0",
                              "only:before:hidden only:after:w-0 only:after:border-t-0",
                            ].join(" "),
                          },
                        }}
                      >
                        <OrganizationChart.Content
                          pt={{
                            root: {
                              className:
                                "relative z-10 inline-flex justify-center",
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

            {/* Coordination Connector Bar to B1–B4 */}
            <div className="mx-auto mt-1 flex flex-col items-center">
              <div className="h-5 w-0.5 bg-[#0f5c3a]" />
              <span className="rounded-full border border-[#c9a227] bg-[#0f5c3a] px-3 py-0.5 text-[10px] font-bold tracking-wider text-[#f8e7a8] uppercase shadow-sm">
                Garis Koordinasi Bidang
              </span>
              <div className="h-4 w-0.5 bg-[#0f5c3a]" />
              <div className="w-[75%] border-t-2 border-[#0f5c3a]" />
            </div>

            {/* Lower Tier: Balanced 4-Column Division Grid (B1–B4) */}
            <div className="grid grid-cols-4 items-stretch gap-3">
              {divisions.map((division) => (
                <div key={division.code} className="flex flex-col">
                  <div className="mx-auto h-4 w-0.5 bg-[#0f5c3a]" />
                  <DivisionCard division={division} />
                </div>
              ))}
            </div>
          </div>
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
