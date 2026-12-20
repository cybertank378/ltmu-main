import { SuperAdminDashboardView } from "@/sections/dashboard/organisms/SuperAdminDashboardView";

interface SuperAdminDashboardSectionProps {
  readonly adminName: string;
}

export function SuperAdminDashboardSection({
  adminName,
}: SuperAdminDashboardSectionProps) {
  return <SuperAdminDashboardView adminName={adminName} />;
}
