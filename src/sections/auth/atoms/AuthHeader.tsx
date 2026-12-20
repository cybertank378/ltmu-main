import { ShieldCheck } from "lucide-react";

interface AuthHeaderProps {
  readonly eyebrow: string;
  readonly title: string;
  readonly subtitle: string;
}

export function AuthHeader({ eyebrow, title, subtitle }: AuthHeaderProps) {
  return (
    <div className="space-y-2.5 text-left">
      <div className="inline-flex items-center gap-2 rounded-full border border-ltmnu-200 bg-ltmnu-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-ltmnu-800">
        <ShieldCheck size={13} className="shrink-0" aria-hidden="true" />
        <span>{eyebrow}</span>
      </div>
      <h1 className="break-words font-serif text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
        {title}
      </h1>
      <p className="break-words text-sm leading-relaxed text-slate-600">
        {subtitle}
      </p>
    </div>
  );
}
