interface AuthHeaderProps {
  readonly eyebrow: string;
  readonly title: string;
  readonly subtitle: string;
}

export function AuthHeader({ eyebrow, title, subtitle }: AuthHeaderProps) {
  return (
    <div className="text-center">
      <p className="text-xs font-bold uppercase tracking-widest text-ltmnu-800">
        {eyebrow}
      </p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
        {title}
      </h1>
      <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
    </div>
  );
}
