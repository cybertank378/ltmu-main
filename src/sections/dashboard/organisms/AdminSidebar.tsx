"use client";

import {
  Building2,
  CalendarRange,
  ChevronLeft,
  ChevronRight,
  FileText,
  HandHeart,
  History,
  Images,
  Inbox,
  LayoutDashboard,
  LogOut,
  Milestone,
  MonitorSmartphone,
  Newspaper,
  Settings,
  ShieldCheck,
  Sparkles,
  Wallet,
} from "lucide-react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { type ComponentType, useState } from "react";
import type { UserRole } from "@/modules/auth/domain/entities/UserEntity";
import { logoutAction } from "@/modules/auth/presentation/actions/AuthActions";
import { Button } from "@/shared-ui/components/Button";

interface AdminSidebarProps {
  readonly userEmail: string;
  readonly userRole: UserRole;
}

interface NavItem {
  readonly label: string;
  readonly href: string;
  readonly icon: ComponentType<{ size?: number; className?: string }>;
  readonly roles: readonly UserRole[];
}

interface NavGroup {
  readonly label: string;
  readonly items: readonly NavItem[];
}

const ADMIN_NAV_GROUPS: readonly NavGroup[] = [
  {
    label: "Utama",
    items: [
      {
        label: "Ringkasan",
        href: "/dashboard",
        icon: LayoutDashboard,
        roles: ["SUPER_ADMIN", "ADMIN_LTMNU"],
      },
      {
        label: "Hero Slider",
        href: "/dashboard/hero",
        icon: Images,
        roles: ["SUPER_ADMIN", "ADMIN_LTMNU"],
      },
      {
        label: "Konten Frontend",
        href: "/dashboard/contents",
        icon: FileText,
        roles: ["SUPER_ADMIN", "ADMIN_LTMNU"],
      },
    ],
  },
  {
    label: "Lembaga",
    items: [
      {
        label: "Profil & Pengurus",
        href: "/dashboard/profil",
        icon: Building2,
        roles: ["SUPER_ADMIN", "ADMIN_LTMNU"],
      },
      {
        label: "Sejarah & Timeline",
        href: "/dashboard/timeline",
        icon: Milestone,
        roles: ["SUPER_ADMIN", "ADMIN_LTMNU"],
      },
      {
        label: "TakmirDigital",
        href: "/dashboard/takmir-digital",
        icon: MonitorSmartphone,
        roles: ["SUPER_ADMIN", "ADMIN_LTMNU"],
      },
      {
        label: "Program & Agenda",
        href: "/dashboard/program",
        icon: CalendarRange,
        roles: ["SUPER_ADMIN", "ADMIN_LTMNU"],
      },
    ],
  },
  {
    label: "Keuangan & Donasi",
    items: [
      {
        label: "Crowdfunding",
        href: "/dashboard/crowdfunding",
        icon: HandHeart,
        roles: ["SUPER_ADMIN", "ADMIN_LTMNU"],
      },
      {
        label: "Kas & Keuangan",
        href: "/dashboard/keuangan",
        icon: Wallet,
        roles: ["SUPER_ADMIN", "ADMIN_LTMNU"],
      },
      {
        label: "Ekosistem Premium",
        href: "/dashboard/premium",
        icon: Sparkles,
        roles: ["SUPER_ADMIN", "ADMIN_LTMNU"],
      },
    ],
  },
  {
    label: "Publikasi & Sistem",
    items: [
      {
        label: "Publikasi & SEO",
        href: "/dashboard/publikasi",
        icon: Newspaper,
        roles: ["SUPER_ADMIN", "ADMIN_LTMNU"],
      },
      {
        label: "Kotak Masuk",
        href: "/dashboard/kotak-masuk",
        icon: Inbox,
        roles: ["SUPER_ADMIN", "ADMIN_LTMNU"],
      },
      {
        label: "Audit Log",
        href: "/dashboard/audit-log",
        icon: History,
        roles: ["SUPER_ADMIN"],
      },
      {
        label: "Skor Keamanan",
        href: "/dashboard/keamanan",
        icon: ShieldCheck,
        roles: ["SUPER_ADMIN"],
      },
      {
        label: "Pengaturan Global",
        href: "/dashboard/settings",
        icon: Settings,
        roles: ["SUPER_ADMIN"],
      },
    ],
  },
];

const ROLE_BADGE_LABELS: Record<UserRole, string> = {
  SUPER_ADMIN: "SUPER ADMIN",
  ADMIN_LTMNU: "ADMIN LTMNU",
};

function getInitials(email: string, role: UserRole): string {
  if (role === "SUPER_ADMIN") {
    return "SA";
  }
  const local = email.split("@")[0]?.trim() ?? "AL";
  const parts = local.split(/[._-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0]?.[0] ?? ""}${parts[1]?.[0] ?? ""}`.toUpperCase();
  }
  return local.slice(0, 2).toUpperCase();
}

export function AdminSidebar({ userEmail, userRole }: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);

  const initials = getInitials(userEmail, userRole);
  const roleLabel = ROLE_BADGE_LABELS[userRole];

  return (
    <aside
      className={`flex w-full shrink-0 flex-col border-b border-white/10 bg-gradient-to-b from-[#064d36] via-[#073e2d] to-[#052c20] text-emerald-50 shadow-xl transition-[width] duration-200 lg:h-full lg:overflow-y-auto lg:border-r lg:border-b-0 ${
        collapsed ? "lg:w-[76px]" : "lg:w-64"
      }`}
    >
      {/* Header Brand + Collapse Toggle */}
      <div
        className={`flex items-center border-b border-white/10 py-4 ${
          collapsed ? "justify-center px-2" : "justify-between gap-2 px-4"
        }`}
      >
        <div
          className={`flex min-w-0 items-center ${
            collapsed ? "justify-center" : "gap-3"
          }`}
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-0.5 shadow-sm ring-1 ring-white/20">
            <Image
              src="/web-app-manifest-192x192.png"
              alt="Logo CMS LTMNU Kota Tangerang"
              width={36}
              height={36}
              unoptimized
              priority
              className="h-9 w-9 object-contain"
            />
          </div>
          {!collapsed ? (
            <div className="min-w-0">
              <p className="truncate text-sm font-bold tracking-tight text-white">
                CMS LTMNU
              </p>
              <p className="truncate text-[11px] font-medium text-emerald-200/75">
                Kota Tangerang
              </p>
            </div>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => setCollapsed((prev) => !prev)}
          aria-label={collapsed ? "Perluas sidebar" : "Ciutkan sidebar"}
          title={collapsed ? "Perluas sidebar" : "Ciutkan sidebar"}
          className="hidden h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-white/5 text-emerald-100/80 transition hover:bg-white/15 hover:text-white lg:inline-flex"
        >
          {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
      </div>

      {/* Grouped Navigation */}
      <nav
        aria-label="Navigasi CMS Admin"
        className="flex flex-1 flex-col gap-4 overflow-y-auto p-3"
      >
        {ADMIN_NAV_GROUPS.map((group) => {
          const visibleItems = group.items.filter((item) =>
            item.roles.includes(userRole),
          );
          if (visibleItems.length === 0) {
            return null;
          }

          return (
            <div key={group.label} className="space-y-1">
              {!collapsed ? (
                <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-emerald-200/50">
                  {group.label}
                </p>
              ) : (
                <div className="mx-auto mb-1 h-px w-6 bg-white/10" />
              )}

              <div className="flex flex-wrap gap-1 lg:flex-col lg:flex-nowrap">
                {visibleItems.map((item) => {
                  const isActive =
                    item.href === "/dashboard"
                      ? pathname === "/dashboard"
                      : pathname.startsWith(item.href);
                  const Icon = item.icon;

                  return (
                    <button
                      key={item.href}
                      type="button"
                      title={collapsed ? item.label : undefined}
                      onClick={() => router.push(item.href)}
                      className={`group relative flex cursor-pointer items-center rounded-xl text-sm transition-all ${
                        collapsed
                          ? "h-10 w-10 justify-center self-center p-0"
                          : "w-full gap-3 px-3 py-2 text-left"
                      } ${
                        isActive
                          ? "bg-emerald-500/20 font-semibold text-white shadow-xs ring-1 ring-white/15"
                          : "font-medium text-emerald-100/75 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      {isActive && !collapsed ? (
                        <span
                          aria-hidden="true"
                          className="absolute top-1.5 bottom-1.5 left-0 w-1 rounded-r-full bg-amber-400"
                        />
                      ) : null}
                      <Icon
                        size={17}
                        className={`shrink-0 ${
                          isActive
                            ? "text-amber-300"
                            : "text-emerald-200/70 group-hover:text-white"
                        }`}
                      />
                      {!collapsed ? (
                        <span className="truncate">{item.label}</span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      {/* Pinned Profile Card Footer */}
      <div className="mt-auto border-t border-white/10 p-3">
        <div
          className={`rounded-2xl border border-white/10 bg-white/5 p-3 backdrop-blur-sm ${
            collapsed ? "flex flex-col items-center gap-2 p-2" : ""
          }`}
        >
          <div
            className={`flex items-center ${
              collapsed ? "justify-center" : "gap-2.5"
            }`}
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-500/30 text-xs font-bold text-white ring-1 ring-white/20">
              {initials}
            </div>
            {!collapsed ? (
              <div className="min-w-0 flex-1">
                <p
                  title={userEmail}
                  className="truncate text-xs font-semibold text-white"
                >
                  {userEmail}
                </p>
                <span className="mt-1 inline-flex items-center rounded-full border border-amber-400/30 bg-amber-400/15 px-2 py-0.5 text-[10px] font-bold tracking-wider text-amber-300">
                  {roleLabel}
                </span>
              </div>
            ) : null}
          </div>

          <form
            action={logoutAction}
            className={collapsed ? "w-full" : "mt-3 w-full"}
          >
            <Button
              type="submit"
              size="sm"
              variant="outline"
              fullWidth
              aria-label="Keluar"
              leftIcon={LogOut}
              className={`border-white/20 bg-white/10 text-white hover:bg-red-500/85 hover:border-red-400 ${
                collapsed ? "px-0 justify-center" : ""
              }`}
            >
              {collapsed ? "" : "Keluar"}
            </Button>
          </form>
        </div>
      </div>
    </aside>
  );
}
