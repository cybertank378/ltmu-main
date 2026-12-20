import type { Metadata } from "next";
import {
  getCachedExecutiveSummary,
  getCachedHeroSlides,
  getCachedOrgProfile,
  getCachedOrgTimeline,
  getCachedPriorityPrograms,
} from "@/libs/publicCachedQueries";
import { HeroSlider } from "@/sections/hero/organisms/HeroSlider";
import { HomeExecutiveSummary } from "@/sections/landing/organisms/HomeExecutiveSummary";
import { HomeOrganizationTimeline } from "@/sections/organization/organisms/HomeOrganizationTimeline";
import { HomePriorityPrograms } from "@/sections/program/organisms/HomePriorityPrograms";

export const metadata: Metadata = {
  title: "Serambi | LTMNU Kota Tangerang",
  description:
    "Portal Resmi Lembaga Takmir Masjid Nahdlatul Ulama Kota Tangerang — Program Prioritas, Crowdfunding Kemakmuran Masjid, Transparansi Keuangan, dan Publikasi.",
};

export default async function SerambiHomePage() {
  const [slides, timelineItems, programs, profile, summary] = await Promise.all(
    [
      getCachedHeroSlides(),
      getCachedOrgTimeline(),
      getCachedPriorityPrograms(),
      getCachedOrgProfile(),
      getCachedExecutiveSummary(),
    ],
  );

  return (
    <div>
      <HeroSlider slides={slides} />
      <main className="mx-auto max-w-7xl space-y-16 px-4 py-12 sm:px-6 lg:px-8">
        <HomeOrganizationTimeline items={timelineItems} />
        <HomePriorityPrograms programs={programs} />
        <HomeExecutiveSummary
          summary={summary}
          orgName={profile?.name ?? "PC LTMNU Kota Tangerang"}
          skNumber={
            profile?.skNumber ??
            "SK PCNU Kota Tangerang — 13 Kecamatan & 104 Kelurahan"
          }
        />
      </main>
    </div>
  );
}
