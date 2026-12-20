import { getCmsContainer } from "@/core/di/container";
import { AuditLogTable } from "@/sections/audit/organisms/AuditLogTable";
import { requireAdminSession } from "@/security/adminSession";

export default async function DashboardAuditLogPage() {
  await requireAdminSession(["SUPER_ADMIN"]);
  const { auditLogRepository } = getCmsContainer();
  const logs = await auditLogRepository.listRecent(50);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold tracking-tight text-slate-950">
          Audit Log &amp; Rollback Snapshot
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Riwayat perubahan seluruh entitas CMS beserta fitur pengembalian
          snapshot untuk SUPER_ADMIN.
        </p>
      </div>
      <AuditLogTable logs={logs} />
    </div>
  );
}
