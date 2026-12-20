interface PublicationHeroCardProps {
  readonly eyebrow: string;
  readonly title: string;
  readonly subtitle: string;
}

export function PublicationHeroCard({
  eyebrow,
  title,
  subtitle,
}: PublicationHeroCardProps) {
  return (
    <div className="rounded-2xl border border-ltmnu-900/15 bg-ltmnu-950 px-6 py-8 text-white sm:px-8">
      <p className="text-xs font-semibold uppercase tracking-widest text-emerald-300">
        {eyebrow}
      </p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
        {title}
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-emerald-100/90">{subtitle}</p>
    </div>
  );
}
