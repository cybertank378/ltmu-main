"use client";

import {
  Building2,
  CalendarRange,
  FileText,
  HandHeart,
  History,
  Images,
  Inbox,
  LayoutDashboard,
  LogOut,
  Milestone,
  MonitorSmartphone,
  Settings,
  Sparkles,
  Wallet,
} from "lucide-react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import type { ComponentType } from "react";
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

const ADMIN_NAV_ITEMS: readonly NavItem[] = [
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
  {
    label: "Publikasi & SEO",
    href: "/dashboard/publikasi",
    icon: FileText,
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
    label: "Pengaturan Global",
    href: "/dashboard/settings",
    icon: Settings,
    roles: ["SUPER_ADMIN"],
  },
];

export function AdminSidebar({ userEmail, userRole }: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const visibleItems = ADMIN_NAV_ITEMS.filter((item) =>
    item.roles.includes(userRole),
  );

  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-slate-200 bg-ltmnu-950 text-emerald-50 lg:h-full lg:w-64 lg:overflow-y-auto lg:border-r lg:border-b-0">
      <div className="flex items-center gap-3 border-b border-white/10 px-5 py-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white p-0.5 shadow-xs">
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
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-white">CMS LTMNU</p>
          <p className="truncate text-[11px] text-emerald-200/80">
            Kota Tangerang
          </p>
        </div>
      </div>

      <nav
        aria-label="Navigasi CMS Admin"
        className="flex flex-1 flex-wrap gap-1 p-3 lg:flex-col lg:flex-nowrap"
      >
        {visibleItems.map((item) => {
          const isActive =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Button
              key={item.href}
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => router.push(item.href)}
              className={`justify-start gap-2.5 text-left ${
                isActive
                  ? "bg-white/15 font-semibold text-white hover:bg-white/20"
                  : "text-emerald-100/80 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon size={16} />
              <span>{item.label}</span>
            </Button>
          );
        })}
      </nav>

      <div className="mt-auto border-t border-white/10 p-4">
        <p className="truncate text-xs font-semibold text-white">{userEmail}</p>
        <p className="mt-0.5 text-[11px] font-medium uppercase tracking-wider text-amber-300">
          {userRole}
        </p>
        <form action={logoutAction} className="mt-3">
          <Button
            type="submit"
            size="sm"
            variant="outline"
            fullWidth
            leftIcon={LogOut}
            className="border-white/25 bg-white/10 text-white hover:bg-white/20"
          >
            Keluar
          </Button>
        </form>
      </div>
    </aside>
  );
}
