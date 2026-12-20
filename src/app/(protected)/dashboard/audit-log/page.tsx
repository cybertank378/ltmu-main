import { getCmsContainer } from "@/core/di/container";
import { AuditSection } from "@/sections/audit/pages/AuditSection";
import { requireAdminSession } from "@/security/adminSession";

export const instant = false;

export default async function DashboardAuditLogPage() {
  await requireAdminSession(["SUPER_ADMIN"]);
  const { auditLogRepository } = getCmsContainer();
  const logs = await auditLogRepository.listRecent(50);

  return <AuditSection logs={logs} />;
}
