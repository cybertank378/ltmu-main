interface AuditDetailFieldProps {
  readonly action: string;
}

export function AuditDetailField({ action }: AuditDetailFieldProps) {
  return (
    <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
      {action}
    </span>
  );
}
