import { SectionHeading } from "@/sections/landing/atoms/SectionHeading";

interface ServicesSectionProps {
  readonly content: Record<string, unknown>;
}

interface ServiceItem {
  readonly title: string;
  readonly description: string;
}

function extractServiceItems(raw: unknown): readonly ServiceItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is Record<string, unknown> =>
        typeof item === "object" && item !== null,
    )
    .map((item) => ({
      title: typeof item.title === "string" ? item.title : "",
      description: typeof item.description === "string" ? item.description : "",
    }))
    .filter((item) => item.title.length > 0);
}

export function ServicesSection({ content }: ServicesSectionProps) {
  const eyebrow =
    typeof content.eyebrow === "string" ? content.eyebrow : "Layanan";
  const heading = typeof content.heading === "string" ? content.heading : "";
  const items = extractServiceItems(content.items);

  return (
    <section className="space-y-6">
      <SectionHeading eyebrow={eyebrow} heading={heading} />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {items.map((item) => (
          <article
            key={item.title}
            className="rounded-xl border border-slate-200 bg-white p-6"
          >
            <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {item.description}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
