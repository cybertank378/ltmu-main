import { AdminLtmnuDashboardView } from "@/sections/dashboard/organisms/AdminLtmnuDashboardView";

interface AdminLtmnuDashboardSectionProps {
  readonly adminName: string;
}

export function AdminLtmnuDashboardSection({
  adminName,
}: AdminLtmnuDashboardSectionProps) {
  return <AdminLtmnuDashboardView adminName={adminName} />;
}
