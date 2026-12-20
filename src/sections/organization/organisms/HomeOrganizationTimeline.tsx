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

interface HomeOrganizationTimelineProps {
  readonly items: readonly OrganizationTimelineRecord[];
}

export function HomeOrganizationTimeline({
  items,
}: HomeOrganizationTimelineProps) {
  const displayItems: readonly TimelineDisplayItem[] =
    items.length > 0 ? items : DEFAULT_ORGANIZATION_TIMELINE;

  const gridColsClass =
    displayItems.length === 1
      ? "grid-cols-1 max-w-md mx-auto"
      : displayItems.length === 2
        ? "grid-cols-1 sm:grid-cols-2"
        : displayItems.length === 3
          ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
          : displayItems.length === 4
            ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
            : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-5";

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

      <ol className={`grid gap-x-8 gap-y-10 ${gridColsClass}`}>
        {displayItems.map((item) => (
          <li key={item.id} className="flex flex-col">
            <p className="text-center font-sans text-4xl font-extrabold tracking-tight text-slate-900 sm:text-[2.75rem] sm:leading-none">
              {item.yearLabel}
            </p>
            <h3 className="mt-4 min-h-[2.5rem] text-center text-xs font-extrabold uppercase leading-snug tracking-wider text-ltmnu-800">
              {item.title}
            </h3>
            <p className="mt-4 text-sm leading-relaxed text-slate-600">
              {item.description}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
