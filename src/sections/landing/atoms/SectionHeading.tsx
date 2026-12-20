interface SectionHeadingProps {
  readonly eyebrow?: string;
  readonly heading: string;
  readonly subtitle?: string;
}

export function SectionHeading({
  eyebrow,
  heading,
  subtitle,
}: SectionHeadingProps) {
  return (
    <div className="max-w-3xl space-y-2">
      {eyebrow ? (
        <p className="text-xs font-bold uppercase tracking-widest text-ltmnu-800">
          {eyebrow}
        </p>
      ) : null}
      <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
        {heading}
      </h2>
      {subtitle ? (
        <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}
