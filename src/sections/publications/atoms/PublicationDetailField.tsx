interface PublicationDetailFieldProps {
  readonly label: string;
  readonly value: string;
}

export function PublicationDetailField({
  label,
  value,
}: PublicationDetailFieldProps) {
  return (
    <div className="space-y-1">
      <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
        {label}
      </dt>
      <dd className="text-sm font-medium text-slate-900">{value}</dd>
    </div>
  );
}
