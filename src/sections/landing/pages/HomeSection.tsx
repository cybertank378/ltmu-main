import type { ExecutiveSummaryMetrics } from "@/libs/publicCachedQueries";
import type { PostRecord } from "@/modules/editorial/domain/interfaces/EditorialInterfaces";
import type { HeroSlideRecord } from "@/modules/hero/domain/interfaces/HeroSlideInterfaces";
import type { OrganizationTimelineRecord } from "@/modules/organization/domain/interfaces/OrganizationTimelineInterfaces";
import type { PriorityProgramRecord } from "@/modules/program/domain/interfaces/PriorityProgramInterfaces";
import type { TakmirDigitalSectionRecord } from "@/modules/settings/domain/interfaces/TakmirDigitalSectionInterfaces";
import { HeroSlider } from "@/sections/hero/organisms/HeroSlider";
import { HomeExecutiveSummary } from "@/sections/landing/organisms/HomeExecutiveSummary";
import { HomeTakmirDigitalSection } from "@/sections/landing/organisms/HomeTakmirDigitalSection";
import { HomeOrganizationTimeline } from "@/sections/organization/organisms/HomeOrganizationTimeline";
import { HomePriorityPrograms } from "@/sections/program/organisms/HomePriorityPrograms";
import { PublicationHomeSection } from "@/sections/publication/organisms/PublicationHomeSection";

interface HomeSectionProps {
  readonly slides: readonly HeroSlideRecord[];
  readonly takmirDigital: TakmirDigitalSectionRecord | null;
  readonly timelineItems: readonly OrganizationTimelineRecord[];
  readonly programs: readonly PriorityProgramRecord[];
  readonly posts: readonly PostRecord[];
  readonly summary: ExecutiveSummaryMetrics;
  readonly orgName: string;
  readonly skNumber: string;
}

export function HomeSection({
  slides,
  takmirDigital,
  timelineItems,
  programs,
  posts,
  summary,
  orgName,
  skNumber,
}: HomeSectionProps) {
  return (
    <main className="w-full overflow-x-clip">
      {/* Band 1: Hero Slider (Hijau Zamrud Gelap) */}
      <HeroSlider slides={slides} />

      {/* Band 2: TakmirDigital (Mint → Putih → Amber Lembut) */}
      <HomeTakmirDigitalSection section={takmirDigital} />

      {/* Band 3: Sejarah & Timeline Organisasi (Krem Hangat → Stone → Biru Langit Lembut) */}
      <div className="relative border-b border-slate-200/70 bg-gradient-to-br from-amber-50/80 via-stone-50 to-sky-50/80 py-14 sm:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(251,191,36,0.14),transparent_55%),radial-gradient(ellipse_at_bottom_right,rgba(14,165,233,0.10),transparent_55%)]"
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <HomeOrganizationTimeline items={timelineItems} />
        </div>
      </div>

      {/* Band 4: Program Prioritas (Zamrud Muda → Teal → Mint → Cyan Lembut) */}
      <div className="relative border-b border-emerald-200/60 bg-gradient-to-br from-emerald-100/80 via-teal-50/85 to-cyan-50/75 py-14 sm:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(16,185,129,0.16),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(20,184,166,0.14),transparent_55%)]"
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <HomePriorityPrograms programs={programs} />
        </div>
      </div>

      {/* Band 4.5: Publikasi Terbaru */}
      {posts.length > 0 ? (
        <div className="relative border-b border-slate-200/70 bg-gradient-to-br from-white via-slate-50/70 to-emerald-50/50 py-14 sm:py-16">
          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <PublicationHomeSection items={posts} />
          </div>
        </div>
      ) : null}

      {/* Band 5: Ringkasan Eksekutif (Slate Lembut → Putih → Emas Hangat → Zamrud Tipis) */}
      <div className="relative bg-gradient-to-tr from-slate-100/95 via-white to-amber-50/80 py-14 sm:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(16,185,129,0.10),transparent_55%),radial-gradient(ellipse_at_bottom_right,rgba(245,158,11,0.12),transparent_55%)]"
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <HomeExecutiveSummary
            summary={summary}
            orgName={orgName}
            skNumber={skNumber}
          />
        </div>
      </div>
    </main>
  );
}
