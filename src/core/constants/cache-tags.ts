export const CACHE_TAGS = {
  HERO_SLIDES: "hero-slides",
  ORG_PROFILE: "org-profile",
  ORG_TIMELINE: "org-timeline",
  BOARD_MEMBERS: "board-members",
  PRIORITY_PROGRAMS: "priority-programs",
  ACTIVITY_SCHEDULES: "activity-schedules",
  CROWDFUNDING_CAMPAIGNS: "crowdfunding-campaigns",
  RECENT_DONATIONS: "recent-donations",
  FINANCE_LEDGER: "finance-ledger",
  POSTS: "posts",
  GALLERY_ITEMS: "gallery-items",
  CONTACT_INBOX: "contact-inbox",
  SITE_SETTINGS: "site-settings",
  TAKMIR_DIGITAL: "takmir-digital",
} as const;

export type CacheTag = (typeof CACHE_TAGS)[keyof typeof CACHE_TAGS];
