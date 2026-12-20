import { SectionHeading } from "@/sections/landing/atoms/SectionHeading";

interface PortfolioSectionProps {
  readonly content: Record<string, unknown>;
}

interface PortfolioItem {
  readonly title: string;
  readonly metric: string;
  readonly summary: string;
}

function extractPortfolioItems(raw: unknown): readonly PortfolioItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is Record<string, unknown> =>
        typeof item === "object" && item !== null,
    )
    .map((item) => ({
      title: typeof item.title === "string" ? item.title : "",
      metric: typeof item.metric === "string" ? item.metric : "",
      summary: typeof item.summary === "string" ? item.summary : "",
    }))
    .filter((item) => item.title.length > 0);
}

export function PortfolioSection({ content }: PortfolioSectionProps) {
  const eyebrow =
    typeof content.eyebrow === "string" ? content.eyebrow : "Portofolio";
  const heading = typeof content.heading === "string" ? content.heading : "";
  const items = extractPortfolioItems(content.items);

  return (
    <section className="space-y-6">
      <SectionHeading eyebrow={eyebrow} heading={heading} />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {items.map((item) => (
          <article
            key={item.title}
            className="rounded-xl border border-slate-200 bg-white p-6"
          >
            <p className="text-xs font-bold uppercase tracking-wider text-ltmnu-800">
              {item.metric}
            </p>
            <h3 className="mt-2 text-lg font-bold text-slate-900">
              {item.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {item.summary}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
