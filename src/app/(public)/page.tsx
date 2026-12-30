import type { Metadata } from "next";
import {
  getCachedExecutiveSummary,
  getCachedHeroSlides,
  getCachedOrgProfile,
  getCachedOrgTimeline,
  getCachedPriorityPrograms,
  getCachedPublishedPosts,
  getCachedTakmirDigitalSection,
} from "@/libs/publicCachedQueries";
import { HomeSection } from "@/sections/landing/pages/HomeSection";

export const metadata: Metadata = {
  title: "Serambi | LTMNU Kota Tangerang",
  description:
    "Portal Resmi Lembaga Takmir Masjid Nahdlatul Ulama Kota Tangerang — Program Prioritas, Crowdfunding Kemakmuran Masjid, Transparansi Keuangan, dan Publikasi.",
};

export default async function SerambiHomePage() {
  const [
    slides,
    takmirDigital,
    timelineItems,
    programs,
    posts,
    profile,
    summary,
  ] = await Promise.all([
    getCachedHeroSlides(),
    getCachedTakmirDigitalSection(),
    getCachedOrgTimeline(),
    getCachedPriorityPrograms(),
    getCachedPublishedPosts(),
    getCachedOrgProfile(),
    getCachedExecutiveSummary(),
  ]);

  return (
    <HomeSection
      slides={slides}
      takmirDigital={takmirDigital}
      timelineItems={timelineItems}
      programs={programs}
      posts={posts}
      summary={summary}
      orgName={profile?.name ?? "LTMNU Kota Tangerang"}
      skNumber={
        profile?.skNumber ??
        "SK PCNU Kota Tangerang — 13 Kecamatan & 104 Kelurahan"
      }
    />
  );
}
