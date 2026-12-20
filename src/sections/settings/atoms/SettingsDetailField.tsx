interface SettingsDetailFieldProps {
  readonly label: string;
  readonly value: string;
}

export function SettingsDetailField({
  label,
  value,
}: SettingsDetailFieldProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5">
      <p className="text-[11px] font-semibold text-slate-500">{label}</p>
      <p className="mt-0.5 truncate text-xs font-bold text-slate-900">
        {value || "—"}
      </p>
    </div>
  );
}
