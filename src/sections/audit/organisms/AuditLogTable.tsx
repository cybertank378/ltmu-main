"use client";

import { RotateCcw } from "lucide-react";
import { useActionState } from "react";
import type { AuditLogRecord } from "@/modules/audit/domain/interfaces/AuditLogInterfaces";
import {
  type CmsActionState,
  rollbackAuditAction,
} from "@/modules/cms/presentation/actions/CmsCoreActions";
import { Button } from "@/shared-ui/components/Button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/shared-ui/components/Table";
import TextField from "@/shared-ui/components/TextField";

const INITIAL_STATE: CmsActionState = { ok: false, message: null };

interface AuditLogTableProps {
  readonly logs: readonly AuditLogRecord[];
}

export function AuditLogTable({ logs }: AuditLogTableProps) {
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

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <Table>
          <TableHead>
            <TableRow>
              <TableHeaderCell>Waktu</TableHeaderCell>
              <TableHeaderCell>Role</TableHeaderCell>
              <TableHeaderCell>Entitas</TableHeaderCell>
              <TableHeaderCell>Aksi</TableHeaderCell>
              <TableHeaderCell className="text-right">Rollback</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {logs.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-slate-500">
                  Belum ada catatan audit log.
                </TableCell>
              </TableRow>
            ) : (
              logs.map((log) => (
                <TableRow key={log.id}>
                  <TableCell className="font-mono text-xs text-slate-600">
                    {log.createdAt.toISOString()}
                  </TableCell>
                  <TableCell className="text-xs font-semibold text-slate-800">
                    {log.actorRole}
                  </TableCell>
                  <TableCell className="text-xs text-slate-700">
                    {log.entityType}{" "}
                    <span className="font-mono text-slate-400">
                      ({log.entityId.slice(0, 8)})
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                      {log.action}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    {log.beforeSnapshot || log.afterSnapshot ? (
                      <form action={formAction} className="inline-flex">
                        <TextField
                          name="auditLogId"
                          type="hidden"
                          defaultValue={log.id}
                        />
                        <Button
                          type="submit"
                          size="sm"
                          variant="outline"
                          leftIcon={RotateCcw}
                          isLoading={isPending}
                        >
                          Rollback
                        </Button>
                      </form>
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
