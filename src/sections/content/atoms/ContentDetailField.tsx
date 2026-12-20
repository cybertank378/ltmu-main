interface ContentDetailFieldProps {
  readonly label: string;
  readonly value: string;
  readonly mono?: boolean;
}

export function ContentDetailField({
  label,
  value,
  mono = false,
}: ContentDetailFieldProps) {
  return (
    <div className="space-y-1">
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
        {label}
      </p>
      <p
        className={`text-sm font-medium text-slate-900 ${mono ? "font-mono" : ""}`}
      >
        {value}
      </p>
    </div>
  );
}
