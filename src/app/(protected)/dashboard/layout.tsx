import { type ReactNode, Suspense } from "react";
import { AdminSidebar } from "@/sections/dashboard/organisms/AdminSidebar";
import { requireAdminSession } from "@/security/adminSession";

interface DashboardLayoutProps {
  readonly children: ReactNode;
}

async function AuthenticatedDashboardShell({ children }: DashboardLayoutProps) {
  const actor = await requireAdminSession();

  return (
    <div className="flex min-h-screen flex-col bg-[#f6f8f5] text-slate-900 lg:flex-row">
      <AdminSidebar userEmail={actor.email} userRole={actor.role} />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-ltmnu-800">
              Panel Pengelola Konten &amp; Transparansi
            </p>
            <p className="text-sm font-bold text-slate-950">
              PC LTMNU Kota Tangerang
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs font-semibold text-slate-900">
              {actor.email}
            </p>
            <p className="text-[11px] font-medium text-slate-500">
              Role: {actor.role}
            </p>
          </div>
        </header>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}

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
