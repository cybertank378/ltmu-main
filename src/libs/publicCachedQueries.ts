import { cacheLife, cacheTag } from "next/cache";
import { CACHE_TAGS } from "@/core/constants/cache-tags";
import { getCmsContainer } from "@/core/di/container";
import type { FinancialDashboardData } from "@/modules/cashbook/application/usecases/GetFinancialSummaryUseCase";
import type {
  CrowdfundingCampaignRecord,
  DonationRecord,
} from "@/modules/donation/domain/interfaces/DonationInterfaces";
import type {
  GalleryItemRecord,
  PostRecord,
} from "@/modules/editorial/domain/interfaces/EditorialInterfaces";
import type { HeroSlideRecord } from "@/modules/hero/domain/interfaces/HeroSlideInterfaces";
import type { BoardMemberRecord } from "@/modules/organization/domain/interfaces/BoardMemberInterfaces";
import type { OrganizationProfileRecord } from "@/modules/organization/domain/interfaces/OrganizationProfileInterfaces";
import type { OrganizationTimelineRecord } from "@/modules/organization/domain/interfaces/OrganizationTimelineInterfaces";
import type { ActivityScheduleRecord } from "@/modules/program/domain/interfaces/ActivityScheduleInterfaces";
import type { PriorityProgramRecord } from "@/modules/program/domain/interfaces/PriorityProgramInterfaces";
import type { SiteSettingRecord } from "@/modules/settings/domain/interfaces/SiteSettingInterfaces";
import type { TakmirDigitalSectionRecord } from "@/modules/settings/domain/interfaces/TakmirDigitalSectionInterfaces";

export interface ExecutiveSummaryMetrics {
  readonly activeCampaigns: number;
  readonly totalCollectedCampaigns: number;
  readonly totalFinanceBalance: number;
  readonly publishedPosts: number;
}

export async function getCachedHeroSlides(): Promise<
  readonly HeroSlideRecord[]
> {
  "use cache";
  cacheTag(CACHE_TAGS.HERO_SLIDES);
  cacheLife("minutes");

  try {
    const { heroSlideRepository } = getCmsContainer();
    const all = await heroSlideRepository.listAll();
    return all.filter((slide) => slide.isActive);
  } catch {
    return [];
  }
}

export async function getCachedOrgProfile(): Promise<OrganizationProfileRecord | null> {
  "use cache";
  cacheTag(CACHE_TAGS.ORG_PROFILE);
  cacheLife("minutes");

  try {
    const { organizationProfileRepository } = getCmsContainer();
    return await organizationProfileRepository.getDefault();
  } catch {
    return null;
  }
}

export async function getCachedOrgTimeline(): Promise<
  readonly OrganizationTimelineRecord[]
> {
  "use cache";
  cacheTag(CACHE_TAGS.ORG_TIMELINE);
  cacheLife("minutes");

  try {
    const { organizationTimelineRepository } = getCmsContainer();
    const all = await organizationTimelineRepository.listAll();
    return all.filter((item) => item.isActive);
  } catch {
    return [];
  }
}

export async function getCachedBoardMembers(): Promise<
  readonly BoardMemberRecord[]
> {
  "use cache";
  cacheTag(CACHE_TAGS.BOARD_MEMBERS);
  cacheLife("minutes");

  try {
    const { boardMemberRepository } = getCmsContainer();
    const all = await boardMemberRepository.listAll();
    return all.filter((member) => member.isActive);
  } catch {
    return [];
  }
}

export async function getCachedPriorityPrograms(): Promise<
  readonly PriorityProgramRecord[]
> {
  "use cache";
  cacheTag(CACHE_TAGS.PRIORITY_PROGRAMS);
  cacheLife("minutes");

  try {
    const { listPriorityProgramsUseCase } = getCmsContainer();
    return await listPriorityProgramsUseCase.execute({ onlyPublished: true });
  } catch {
    return [];
  }
}

export async function getCachedActivitySchedules(): Promise<
  readonly ActivityScheduleRecord[]
> {
  "use cache";
  cacheTag(CACHE_TAGS.ACTIVITY_SCHEDULES);
  cacheLife("minutes");

  try {
    const { listActivitySchedulesUseCase } = getCmsContainer();
    return await listActivitySchedulesUseCase.execute({ onlyActive: true });
  } catch {
    return [];
  }
}

export async function getCachedSiteSettings(): Promise<SiteSettingRecord | null> {
  "use cache";
  cacheTag(CACHE_TAGS.SITE_SETTINGS);
  cacheLife("minutes");

  try {
    const { siteSettingRepository } = getCmsContainer();
    return await siteSettingRepository.getDefault();
  } catch {
    return null;
  }
}

export async function getCachedTakmirDigitalSection(): Promise<TakmirDigitalSectionRecord | null> {
  "use cache";
  cacheTag(CACHE_TAGS.TAKMIR_DIGITAL);
  cacheLife("minutes");

  try {
    const { takmirDigitalSectionRepository } = getCmsContainer();
    return await takmirDigitalSectionRepository.getDefault();
  } catch {
    return null;
  }
}

export async function getCachedExecutiveSummary(): Promise<ExecutiveSummaryMetrics> {
  "use cache";
  cacheTag(
    CACHE_TAGS.CROWDFUNDING_CAMPAIGNS,
    CACHE_TAGS.FINANCE_LEDGER,
    CACHE_TAGS.POSTS,
  );
  cacheLife("minutes");

  try {
    const { crowdfundingRepository, financeRepository, publicationRepository } =
      getCmsContainer();

    const [campaigns, financeSummary, publishedPosts] = await Promise.all([
      crowdfundingRepository.listCampaigns(),
      financeRepository.getSummary(),
      publicationRepository.listPosts({ status: "PUBLISHED", limit: 1000 }),
    ]);

    const activeCampaigns = campaigns.filter(
      (campaign) => campaign.status === "ACTIVE",
    ).length;
    const totalCollectedCampaigns = campaigns.reduce(
      (sum, campaign) => sum + campaign.collectedAmount,
      0,
    );

    return {
      activeCampaigns,
      totalCollectedCampaigns,
      totalFinanceBalance: financeSummary.balance,
      publishedPosts: publishedPosts.length,
    };
  } catch {
    return {
      activeCampaigns: 0,
      totalCollectedCampaigns: 0,
      totalFinanceBalance: 0,
      publishedPosts: 0,
    };
  }
}

export async function getCachedActiveCampaigns(): Promise<
  readonly CrowdfundingCampaignRecord[]
> {
  "use cache";
  cacheTag(CACHE_TAGS.CROWDFUNDING_CAMPAIGNS);
  cacheLife("minutes");

  try {
    const { listActiveCampaignsUseCase } = getCmsContainer();
    return await listActiveCampaignsUseCase.execute();
  } catch {
    return [];
  }
}

export async function getCachedVerifiedDonations(): Promise<
  readonly DonationRecord[]
> {
  "use cache";
  cacheTag(CACHE_TAGS.RECENT_DONATIONS);
  cacheLife("minutes");

  try {
    const { crowdfundingRepository } = getCmsContainer();
    return await crowdfundingRepository.listDonations({
      status: "VERIFIED",
      limit: 20,
    });
  } catch {
    return [];
  }
}

export async function getCachedFinancialDashboard(): Promise<FinancialDashboardData> {
  "use cache";
  cacheTag(CACHE_TAGS.FINANCE_LEDGER);
  cacheLife("minutes");

  try {
    const { getFinancialSummaryUseCase } = getCmsContainer();
    return await getFinancialSummaryUseCase.execute(100);
  } catch {
    return {
      summary: { totalIncome: 0, totalExpense: 0, balance: 0 },
      transactions: [],
    };
  }
}

export async function getCachedPublishedPosts(): Promise<
  readonly PostRecord[]
> {
  "use cache";
  cacheTag(CACHE_TAGS.POSTS);
  cacheLife("minutes");

  try {
    const { publicationRepository } = getCmsContainer();
    return await publicationRepository.listPosts({
      status: "PUBLISHED",
      limit: 50,
    });
  } catch {
    return [];
  }
}

export async function getCachedPostBySlug(
  slug: string,
): Promise<PostRecord | null> {
  "use cache";
  cacheTag(CACHE_TAGS.POSTS, `post-${slug}`);
  cacheLife("minutes");

  try {
    const { publicationRepository } = getCmsContainer();
    const post = await publicationRepository.findPostBySlug(slug);
    if (!post || post.status !== "PUBLISHED") {
      return null;
    }
    return post;
  } catch {
    return null;
  }
}

export async function getCachedGalleryItems(): Promise<
  readonly GalleryItemRecord[]
> {
  "use cache";
  cacheTag(CACHE_TAGS.GALLERY_ITEMS);
  cacheLife("minutes");

  try {
    const { publicationRepository } = getCmsContainer();
    return await publicationRepository.listGalleryItems(true);
  } catch {
    return [];
  }
}
