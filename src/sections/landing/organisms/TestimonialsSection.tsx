import { SectionHeading } from "@/sections/landing/atoms/SectionHeading";

interface TestimonialsSectionProps {
  readonly content: Record<string, unknown>;
}

interface TestimonialItem {
  readonly quote: string;
  readonly author: string;
  readonly role: string;
}

function extractTestimonials(raw: unknown): readonly TestimonialItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is Record<string, unknown> =>
        typeof item === "object" && item !== null,
    )
    .map((item) => ({
      quote: typeof item.quote === "string" ? item.quote : "",
      author: typeof item.author === "string" ? item.author : "",
      role: typeof item.role === "string" ? item.role : "",
    }))
    .filter((item) => item.quote.length > 0);
}

export function TestimonialsSection({ content }: TestimonialsSectionProps) {
  const eyebrow =
    typeof content.eyebrow === "string" ? content.eyebrow : "Testimoni";
  const heading = typeof content.heading === "string" ? content.heading : "";
  const items = extractTestimonials(content.items);

  return (
    <section className="space-y-6">
      <SectionHeading eyebrow={eyebrow} heading={heading} />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {items.map((item) => (
          <figure
            key={item.author}
            className="rounded-xl border border-slate-200 bg-white p-6"
          >
            <blockquote className="text-sm leading-relaxed text-slate-700">
              &ldquo;{item.quote}&rdquo;
            </blockquote>
            <figcaption className="mt-4 border-t border-slate-100 pt-3">
              <p className="text-sm font-bold text-slate-900">{item.author}</p>
              <p className="text-xs text-slate-500">{item.role}</p>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
