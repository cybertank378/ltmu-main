"use client";

import { useActionState } from "react";
import type { AuditLogRecord } from "@/modules/audit/domain/interfaces/AuditLogInterfaces";
import {
  type CmsActionState,
  rollbackAuditAction,
} from "@/modules/cms/presentation/actions/CmsCoreActions";
import { AuditTableView } from "@/sections/audit/molecules/AuditTableView";

const INITIAL_STATE: CmsActionState = { ok: false, message: null };

interface AuditViewProps {
  readonly logs: readonly AuditLogRecord[];
}

export function AuditView({ logs }: AuditViewProps) {
  const [state, formAction, isPending] = useActionState(
    rollbackAuditAction,
    INITIAL_STATE,
  );

  return (
    <div className="space-y-4">
      {state.message ? (
        <output
          className={`block rounded-lg px-4 py-2.5 text-xs font-medium ${
            state.ok
              ? "bg-emerald-50 text-emerald-900"
              : "bg-red-50 text-red-700"
          }`}
        >
          {state.message}
        </output>
      ) : null}

      <AuditTableView
        logs={logs}
        isPending={isPending}
        rollbackAction={formAction}
      />
    </div>
  );
}
