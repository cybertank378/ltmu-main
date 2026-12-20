import {
  Building2,
  CheckCircle2,
  Clock,
  Landmark,
  Layers,
  RefreshCw,
} from "lucide-react";
import type { ComponentType } from "react";
import type { OrganizationTimelineRecord } from "@/modules/organization/domain/interfaces/OrganizationTimelineInterfaces";

export interface TimelineDisplayItem {
  readonly id: string;
  readonly yearLabel: string;
  readonly title: string;
  readonly description: string;
}

export const DEFAULT_ORGANIZATION_TIMELINE: readonly TimelineDisplayItem[] = [
  {
    id: "default-1926",
    yearLabel: "1926",
    title: "Masjid Sebagai Pusat Pergerakan",
    description:
      "Sejak awal berdirinya, Nahdlatul Ulama menjadikan masjid sebagai pusat dakwah, pengajian, pendidikan, dan konsolidasi umat.",
  },
  {
    id: "default-1971",
    yearLabel: "1971",
    title: "Pembentukan HTMI",
    description:
      "Didirikan di Surabaya dengan nama Hai'ah Ta'miril Masjid Indonesia (HTMI) sebagai lembaga yang menangani pengembangan dan pemberdayaan masjid.",
  },
  {
    id: "default-2004",
    yearLabel: "2004",
    title: "Perubahan Menjadi LTMI",
    description:
      "Melalui Muktamar NU ke-31 di Donohudan, Boyolali, nama HTMI berubah menjadi Lembaga Takmir Masjid Indonesia (LTMI).",
  },
  {
    id: "default-2010",
    yearLabel: "2010",
    title: "Perubahan Menjadi LTMNU",
    description:
      "Melalui Muktamar NU ke-32 di Makassar, nama lembaga ditetapkan menjadi Lembaga Takmir Masjid Nahdlatul Ulama (LTMNU).",
  },
  {
    id: "default-kini",
    yearLabel: "Kini",
    title: "Perkembangan Saat Ini",
    description:
      "LTMNU terus mengembangkan peran strategis dalam pembinaan takmir, pemetaan masjid, penguatan tata kelola, digitalisasi, dan pemberdayaan masjid sebagai pusat peradaban umat.",
  },
];

interface MilestoneTheme {
  readonly hexBg: string;
  readonly yearText: string;
  readonly titleText: string;
  readonly Icon: ComponentType<{
    size?: number;
    className?: string;
    strokeWidth?: number;
  }>;
}

const MILESTONE_THEMES: readonly MilestoneTheme[] = [
  {
    hexBg: "#3f4f4f",
    yearText: "#3f4f4f",
    titleText: "#334155",
    Icon: Landmark,
  },
  {
    hexBg: "#577389",
    yearText: "#577389",
    titleText: "#334155",
    Icon: Building2,
  },
  {
    hexBg: "#3478b5",
    yearText: "#3478b5",
    titleText: "#334155",
    Icon: RefreshCw,
  },
  {
    hexBg: "#009f6b",
    yearText: "#009f6b",
    titleText: "#334155",
    Icon: Layers,
  },
  {
    hexBg: "#e09f00",
    yearText: "#d99204",
    titleText: "#334155",
    Icon: CheckCircle2,
  },
  {
    hexBg: "#8cb329",
    yearText: "#7a9e22",
    titleText: "#334155",
    Icon: Clock,
  },
];

const HEX_CLIP_PATH =
  "polygon(25% 5%, 75% 5%, 100% 50%, 75% 95%, 25% 95%, 0% 50%)";

const SVG_VIEW_WIDTH = 1000;
const SVG_VIEW_HEIGHT = 440;
const UPPER_HEX_Y = 100;
const LOWER_HEX_Y = 340;
const CORNER_RADIUS = 26;

interface NodePoint {
  readonly x: number;
  readonly y: number;
  readonly isUpper: boolean;
}

function buildWindingPath(points: readonly NodePoint[]): {
  readonly d: string;
  readonly dots: readonly { readonly x: number; readonly y: number }[];
} {
  if (points.length < 2) {
    return { d: "", dots: [] };
  }

  const commands: string[] = [`M ${points[0].x} ${points[0].y}`];
  const dots: { x: number; y: number }[] = [];

  for (let i = 0; i < points.length - 1; i += 1) {
    const curr = points[i];
    const next = points[i + 1];
    const midX = (curr.x + next.x) / 2;
    const midY = (curr.y + next.y) / 2;
    const r = Math.min(CORNER_RADIUS, Math.abs(next.x - curr.x) / 4);
    const dirY = next.y > curr.y ? 1 : -1;

    // Horizontal segment -> rounded corner down/up -> vertical segment -> rounded corner -> horizontal into next node
    commands.push(`L ${midX - r} ${curr.y}`);
    commands.push(`Q ${midX} ${curr.y} ${midX} ${curr.y + dirY * r}`);
    commands.push(`L ${midX} ${next.y - dirY * r}`);
    commands.push(`Q ${midX} ${next.y} ${midX + r} ${next.y}`);
    commands.push(`L ${next.x} ${next.y}`);

    dots.push({ x: midX, y: midY });
  }

  return { d: commands.join(" "), dots };
}

function HexagonBadge({
  theme,
  sizeClass = "h-22 w-24",
  iconSize = 32,
}: {
  readonly theme: MilestoneTheme;
  readonly sizeClass?: string;
  readonly iconSize?: number;
}) {
  const Icon = theme.Icon;
  return (
    <div
      className={`relative z-10 flex shrink-0 items-center justify-center shadow-sm transition-transform duration-200 hover:scale-105 ${sizeClass}`}
      style={{
        backgroundColor: theme.hexBg,
        clipPath: HEX_CLIP_PATH,
      }}
    >
      <Icon size={iconSize} strokeWidth={2} className="text-white" />
    </div>
  );
}

interface HomeOrganizationTimelineProps {
  readonly items: readonly OrganizationTimelineRecord[];
}

export function HomeOrganizationTimeline({
  items,
}: HomeOrganizationTimelineProps) {
  const displayItems: readonly TimelineDisplayItem[] =
    items.length > 0 ? items : DEFAULT_ORGANIZATION_TIMELINE;

  const count = displayItems.length;
  const nodePoints: readonly NodePoint[] = displayItems.map((_, index) => ({
    x: ((index + 0.5) / count) * SVG_VIEW_WIDTH,
    y: index % 2 === 0 ? UPPER_HEX_Y : LOWER_HEX_Y,
    isUpper: index % 2 === 0,
  }));
  const { d: pathData, dots } = buildWindingPath(nodePoints);

  return (
    <section
      aria-labelledby="org-timeline-heading"
      className="border-b border-slate-200 pb-14"
    >
      <div className="mb-10 text-center">
        <p className="text-xs font-bold uppercase tracking-widest text-ltmnu-800">
          Sejarah &amp; Transformasi Lembaga
        </p>
        <h2
          id="org-timeline-heading"
          className="mt-1.5 font-serif text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl"
        >
          Perjalanan Perubahan Organisasi LTMNU
        </h2>
      </div>

      {/* Desktop Winding Hexagon Infographic Timeline */}
      <div className="relative hidden lg:block">
        {count >= 2 ? (
          <svg
            aria-hidden="true"
            viewBox={`0 0 ${SVG_VIEW_WIDTH} ${SVG_VIEW_HEIGHT}`}
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-[440px] w-full"
          >
            <path
              d={pathData}
              fill="none"
              stroke="#c9ced4"
              strokeWidth="9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {dots.map((dot) => (
              <circle
                key={`${dot.x}-${dot.y}`}
                cx={dot.x}
                cy={dot.y}
                r="8"
                fill="#ffffff"
                stroke="#374151"
                strokeWidth="3.5"
              />
            ))}
          </svg>
        ) : null}

        <ol
          className="relative z-10 grid h-[440px] gap-4"
          style={{
            gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))`,
          }}
        >
          {displayItems.map((item, index) => {
            const theme = MILESTONE_THEMES[index % MILESTONE_THEMES.length];
            const isUpper = index % 2 === 0;

            return (
              <li
                key={item.id}
                className="relative flex h-full flex-col items-center px-2 text-center"
              >
                {isUpper ? (
                  <>
                    {/* Upper Node: Year above hexagon at y=100px, Title & Desc below */}
                    <div className="flex h-[100px] flex-col items-center justify-end pb-[52px]">
                      <p
                        className="font-sans text-2xl font-extrabold tracking-tight"
                        style={{ color: theme.yearText }}
                      >
                        {item.yearLabel}
                      </p>
                    </div>
                    <div className="-mt-[44px]">
                      <HexagonBadge theme={theme} />
                    </div>
                    <div className="mt-4 max-w-[200px] space-y-1.5">
                      <h3
                        className="text-sm font-extrabold leading-snug"
                        style={{ color: theme.titleText }}
                      >
                        {item.title}
                      </h3>
                      <p className="text-xs leading-relaxed text-slate-500">
                        {item.description}
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    {/* Lower Node: Title & Desc above hexagon at y=340px, Year below */}
                    <div className="flex h-[288px] max-w-[200px] flex-col items-center justify-end space-y-1.5 pb-4">
                      <h3
                        className="text-sm font-extrabold leading-snug"
                        style={{ color: theme.titleText }}
                      >
                        {item.title}
                      </h3>
                      <p className="text-xs leading-relaxed text-slate-500">
                        {item.description}
                      </p>
                    </div>
                    <div className="mt-[8px]">
                      <HexagonBadge theme={theme} />
                    </div>
                    <p
                      className="mt-3 font-sans text-2xl font-extrabold tracking-tight"
                      style={{ color: theme.yearText }}
                    >
                      {item.yearLabel}
                    </p>
                  </>
                )}
              </li>
            );
          })}
        </ol>
      </div>

      {/* Mobile & Tablet Vertical Stepped Hexagon Timeline */}
      <ol className="relative space-y-7 pl-2 lg:hidden">
        <span
          aria-hidden="true"
          className="absolute top-6 bottom-6 left-[34px] w-1 rounded-full bg-slate-300"
        />
        {displayItems.map((item, index) => {
          const theme = MILESTONE_THEMES[index % MILESTONE_THEMES.length];
          return (
            <li key={item.id} className="relative flex items-start gap-4">
              <div className="flex flex-col items-center">
                <HexagonBadge
                  theme={theme}
                  sizeClass="h-14 w-16"
                  iconSize={22}
                />
                {index < count - 1 ? (
                  <span
                    aria-hidden="true"
                    className="relative z-10 mt-3 h-3.5 w-3.5 rounded-full border-[3px] border-slate-700 bg-white"
                  />
                ) : null}
              </div>
              <div className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                <p
                  className="font-sans text-lg font-extrabold tracking-tight"
                  style={{ color: theme.yearText }}
                >
                  {item.yearLabel}
                </p>
                <h3
                  className="mt-1 text-sm font-bold leading-snug"
                  style={{ color: theme.titleText }}
                >
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
