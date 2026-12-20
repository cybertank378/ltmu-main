interface ContactDetailFieldProps {
  readonly status: string;
}

export function ContactDetailField({ status }: ContactDetailFieldProps) {
  const cls =
    status === "REPLIED"
      ? "bg-emerald-50 text-emerald-800"
      : status === "READ"
        ? "bg-sky-50 text-sky-800"
        : "bg-amber-50 text-amber-800";
  return (
    <span className={`rounded px-2 py-0.5 text-xs font-semibold ${cls}`}>
      {status}
    </span>
  );
}
