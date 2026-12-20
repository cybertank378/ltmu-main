import type { AuditLogRecord } from "@/modules/audit/domain/interfaces/AuditLogInterfaces";
import { AuditView } from "@/sections/audit/organisms/AuditView";

interface AuditSectionProps {
  readonly logs: readonly AuditLogRecord[];
}

export function AuditSection({ logs }: AuditSectionProps) {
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
      <AuditView logs={logs} />
    </div>
  );
}
