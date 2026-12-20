import type { UserRole } from "@/modules/auth/domain/entities/UserEntity";

export interface DashboardProgramItem {
  readonly id: string;
  readonly title: string;
  readonly status: string;
  readonly progress: number;
  readonly targetDistrict: string | null;
}

export interface DashboardInboxItem {
  readonly id: string;
  readonly senderName: string;
  readonly category: string;
  readonly subject: string;
  readonly status: string;
  readonly createdAtIso: string;
}

export interface DashboardPostItem {
  readonly id: string;
  readonly title: string;
  readonly type: string;
  readonly status: string;
  readonly updatedAtIso: string;
}

export interface DashboardAuditItem {
  readonly id: string;
  readonly action: string;
  readonly entityType: string;
  readonly actorRole: string;
  readonly createdAtIso: string;
}

export interface DashboardReadinessItem {
  readonly key: string;
  readonly label: string;
  readonly description: string;
  readonly completed: boolean;
  readonly href: string;
}

export interface MonthlyCashflowPoint {
  readonly monthLabel: string;
  readonly income: number;
  readonly expense: number;
}

export interface CampaignChartPoint {
  readonly name: string;
  readonly collected: number;
  readonly target: number;
}

export interface ProgramStatusSlice {
  readonly label: string;
  readonly count: number;
  readonly color: string;
}

export interface EcosystemContentPoint {
  readonly category: string;
  readonly total: number;
}

export interface CmsOverviewData {
  readonly actorEmail: string;
  readonly actorRole: UserRole;
  readonly finance: {
    readonly totalIncome: number;
    readonly totalExpense: number;
    readonly balance: number;
    readonly transactionCount: number;
  };
  readonly crowdfunding: {
    readonly activeCampaigns: number;
    readonly totalCampaigns: number;
    readonly totalTargetAmount: number;
    readonly totalCollectedAmount: number;
    readonly pendingDonationsCount: number;
    readonly pendingDonationsAmount: number;
  };
  readonly contentStats: {
    readonly activeHeroSlides: number;
    readonly totalHeroSlides: number;
    readonly activeBoardMembers: number;
    readonly totalBoardMembers: number;
    readonly ongoingPrograms: number;
    readonly totalPrograms: number;
    readonly totalAgendas: number;
    readonly publishedPosts: number;
    readonly draftPosts: number;
    readonly galleryItems: number;
    readonly unreadContacts: number;
    readonly totalContacts: number;
  };
  readonly charts: {
    readonly monthlyCashflow: readonly MonthlyCashflowPoint[];
    readonly campaignComparison: readonly CampaignChartPoint[];
    readonly programStatusDistribution: readonly ProgramStatusSlice[];
    readonly ecosystemContentBreakdown: readonly EcosystemContentPoint[];
  };
  readonly readinessChecklist: readonly DashboardReadinessItem[];
  readonly recentPrograms: readonly DashboardProgramItem[];
  readonly recentInbox: readonly DashboardInboxItem[];
  readonly recentPosts: readonly DashboardPostItem[];
  readonly recentAuditLogs: readonly DashboardAuditItem[];
}
