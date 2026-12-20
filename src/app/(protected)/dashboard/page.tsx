import { getCmsContainer } from "@/core/di/container";
import { CmsOverviewSection } from "@/sections/dashboard/pages/CmsOverviewSection";
import type {
  CmsOverviewData,
  MonthlyCashflowPoint,
} from "@/sections/dashboard/types/CmsOverviewTypes";
import { requireAdminSession } from "@/security/adminSession";

function buildLastSixMonthsCashflow(
  transactions: readonly {
    readonly type: "INCOME" | "EXPENSE";
    readonly amount: number;
    readonly transactionDate: Date;
  }[],
): readonly MonthlyCashflowPoint[] {
  const now = new Date();
  const buckets: {
    readonly key: string;
    readonly monthLabel: string;
    income: number;
    expense: number;
  }[] = [];

  for (let offset = 5; offset >= 0; offset -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const monthLabel = new Intl.DateTimeFormat("id-ID", {
      month: "short",
      year: "2-digit",
    }).format(d);
    buckets.push({ key, monthLabel, income: 0, expense: 0 });
  }

  const bucketMap = new Map(buckets.map((b) => [b.key, b]));
  for (const tx of transactions) {
    const d = new Date(tx.transactionDate);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const bucket = bucketMap.get(key);
    if (!bucket) {
      continue;
    }
    if (tx.type === "INCOME") {
      bucket.income += tx.amount;
    } else {
      bucket.expense += tx.amount;
    }
  }

  return buckets.map(({ monthLabel, income, expense }) => ({
    monthLabel,
    income,
    expense,
  }));
}

function truncateLabel(text: string, maxLength = 18): string {
  if (text.length <= maxLength) {
    return text;
  }
  return `${text.slice(0, maxLength - 1)}…`;
}

export const instant = false;

export default async function ProtectedDashboardPage() {
  const actor = await requireAdminSession();
  const {
    heroSlideRepository,
    organizationProfileRepository,
    boardMemberRepository,
    siteSettingRepository,
    priorityProgramRepository,
    activityScheduleRepository,
    crowdfundingRepository,
    financeRepository,
    publicationRepository,
    contactRepository,
    auditLogRepository,
  } = getCmsContainer();

  const [
    slides,
    orgProfile,
    boardMembers,
    siteSetting,
    programs,
    agendas,
    campaigns,
    donations,
    financeSummary,
    transactions,
    posts,
    galleryItems,
    contacts,
    auditLogs,
  ] = await Promise.all([
    heroSlideRepository.listAll(),
    organizationProfileRepository.getDefault(),
    boardMemberRepository.listAll(),
    siteSettingRepository.getDefault(),
    priorityProgramRepository.list(),
    activityScheduleRepository.list(),
    crowdfundingRepository.listCampaigns(),
    crowdfundingRepository.listDonations({ limit: 100 }),
    financeRepository.getSummary(),
    financeRepository.listTransactions(100),
    publicationRepository.listPosts({ limit: 100 }),
    publicationRepository.listGalleryItems(),
    contactRepository.list(50),
    auditLogRepository.listRecent(6),
  ]);

  const activeHeroSlides = slides.filter((s) => s.isActive).length;
  const activeBoardMembers = boardMembers.filter((m) => m.isActive).length;
  const ongoingPrograms = programs.filter((p) => p.status === "ONGOING").length;
  const upcomingPrograms = programs.filter(
    (p) => p.status === "UPCOMING",
  ).length;
  const completedPrograms = programs.filter(
    (p) => p.status === "COMPLETED",
  ).length;
  const publishedPosts = posts.filter((p) => p.status === "PUBLISHED").length;
  const draftPosts = posts.filter((p) => p.status === "DRAFT").length;
  const newsPostsCount = posts.filter((p) => p.type === "NEWS").length;
  const khutbahPostsCount = posts.filter((p) => p.type === "KHUTBAH").length;
  const unreadContacts = contacts.filter((c) => c.status === "NEW").length;

  const monthlyCashflow = buildLastSixMonthsCashflow(transactions);
  const campaignComparison = campaigns.slice(0, 5).map((c) => ({
    name: truncateLabel(c.title, 18),
    collected: c.collectedAmount,
    target: c.targetAmount,
  }));

  const activeCampaigns = campaigns.filter((c) => c.status === "ACTIVE").length;
  const totalTargetAmount = campaigns.reduce(
    (sum, c) => sum + c.targetAmount,
    0,
  );
  const totalCollectedAmount = campaigns.reduce(
    (sum, c) => sum + c.collectedAmount,
    0,
  );

  const pendingDonations = donations.filter((d) => d.status === "PENDING");
  const pendingDonationsAmount = pendingDonations.reduce(
    (sum, d) => sum + d.amount,
    0,
  );

  const overviewData: CmsOverviewData = {
    actorEmail: actor.email,
    actorRole: actor.role,
    finance: {
      totalIncome: financeSummary.totalIncome,
      totalExpense: financeSummary.totalExpense,
      balance: financeSummary.balance,
      transactionCount: transactions.length,
    },
    crowdfunding: {
      activeCampaigns,
      totalCampaigns: campaigns.length,
      totalTargetAmount,
      totalCollectedAmount,
      pendingDonationsCount: pendingDonations.length,
      pendingDonationsAmount,
    },
    contentStats: {
      activeHeroSlides,
      totalHeroSlides: slides.length,
      activeBoardMembers,
      totalBoardMembers: boardMembers.length,
      ongoingPrograms,
      totalPrograms: programs.length,
      totalAgendas: agendas.length,
      publishedPosts,
      draftPosts,
      galleryItems: galleryItems.length,
      unreadContacts,
      totalContacts: contacts.length,
    },
    charts: {
      monthlyCashflow,
      campaignComparison,
      programStatusDistribution: [
        { label: "Berjalan", count: ongoingPrograms, color: "#047857" },
        { label: "Akan Datang", count: upcomingPrograms, color: "#d97706" },
        { label: "Selesai", count: completedPrograms, color: "#0284c7" },
      ],
      ecosystemContentBreakdown: [
        { category: "Berita", total: newsPostsCount },
        { category: "Khutbah", total: khutbahPostsCount },
        { category: "Galeri", total: galleryItems.length },
        { category: "Hero", total: activeHeroSlides },
        { category: "Agenda", total: agendas.length },
        { category: "Pengurus", total: activeBoardMembers },
      ],
    },
    readinessChecklist: [
      {
        key: "hero",
        label: "Hero Slider Serambi",
        description:
          activeHeroSlides >= 3
            ? `${activeHeroSlides} slide aktif siap tampil`
            : "Disarankan minimal 3 slide aktif untuk halaman utama",
        completed: activeHeroSlides > 0,
        href: "/dashboard/hero",
      },
      {
        key: "profile",
        label: "Profil Lembaga & Pengurus",
        description:
          orgProfile && activeBoardMembers > 0
            ? `SK & ${activeBoardMembers} pengurus aktif terisi`
            : "Lengkapi Visi, Misi, Nomor SK, dan daftar pengurus",
        completed: Boolean(orgProfile && activeBoardMembers > 0),
        href: "/dashboard/profil",
      },
      {
        key: "programs",
        label: "Program Prioritas & Agenda",
        description:
          programs.length > 0
            ? `${programs.length} program & ${agendas.length} agenda terjadwal`
            : "Tambahkan program unggulan dan jadwal harian/bulanan",
        completed: programs.length > 0,
        href: "/dashboard/program",
      },
      {
        key: "crowdfunding",
        label: "Kampanye Crowdfunding Masjid",
        description:
          activeCampaigns > 0
            ? `${activeCampaigns} kampanye kemakmuran masjid aktif`
            : "Buat kampanye penggalangan dana kemakmuran masjid",
        completed: activeCampaigns > 0,
        href: "/dashboard/crowdfunding",
      },
      {
        key: "publications",
        label: "Berita, Khutbah & Galeri",
        description:
          publishedPosts > 0
            ? `${publishedPosts} publikasi tayang · ${galleryItems.length} foto galeri`
            : "Terbitkan berita kegiatan atau naskah khutbah Jumat",
        completed: publishedPosts > 0,
        href: "/dashboard/publikasi",
      },
      {
        key: "settings",
        label: "Pengaturan Global & WhatsApp",
        description: siteSetting
          ? "Kontak, media sosial & analitik telah dikonfigurasi"
          : "Atur logo, tautan media sosial, WhatsApp, dan GA4/GTM",
        completed: Boolean(siteSetting),
        href: "/dashboard/settings",
      },
    ],
    recentPrograms: programs.slice(0, 5).map((p) => ({
      id: p.id,
      title: p.title,
      status: p.status,
      progress: p.progressPercent,
      targetDistrict: p.targetDistrict,
    })),
    recentInbox: contacts.slice(0, 5).map((c) => ({
      id: c.id,
      senderName: c.fullName,
      category: c.type,
      subject: c.subject,
      status: c.status,
      createdAtIso: c.createdAt.toISOString(),
    })),
    recentPosts: posts.slice(0, 5).map((p) => ({
      id: p.id,
      title: p.title,
      type: p.type,
      status: p.status,
      updatedAtIso: p.updatedAt.toISOString(),
    })),
    recentAuditLogs: auditLogs.slice(0, 6).map((log) => ({
      id: log.id,
      action: log.action,
      entityType: log.entityType,
      actorRole: log.actorRole,
      createdAtIso: log.createdAt.toISOString(),
    })),
  };

  return <CmsOverviewSection data={overviewData} />;
}
