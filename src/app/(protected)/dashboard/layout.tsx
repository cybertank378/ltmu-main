import type { Metadata } from "next";
import { type ReactNode, Suspense } from "react";
import { AdminSidebar } from "@/sections/dashboard/organisms/AdminSidebar";
import { AdminTopbar } from "@/sections/dashboard/organisms/AdminTopbar";
import { requireAdminSession } from "@/security/adminSession";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

interface DashboardLayoutProps {
  readonly children: ReactNode;
}

async function AuthenticatedDashboardShell({ children }: DashboardLayoutProps) {
  const actor = await requireAdminSession();

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-slate-50 text-slate-900 lg:flex-row">
      <AdminSidebar userEmail={actor.email} userRole={actor.role} />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <AdminTopbar userEmail={actor.email} userRole={actor.role} />
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
}

export const instant = false;

export default function ProtectedDashboardLayout({
  children,
}: DashboardLayoutProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#f6f8f5] text-sm text-slate-600">
          Memuat sesi Dashboard LTMNU...
        </div>
      }
    >
      <AuthenticatedDashboardShell>{children}</AuthenticatedDashboardShell>
    </Suspense>
  );
}
