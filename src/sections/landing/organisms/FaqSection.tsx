import { SectionHeading } from "@/sections/landing/atoms/SectionHeading";

interface FaqSectionProps {
  readonly content: Record<string, unknown>;
}

interface FaqItem {
  readonly question: string;
  readonly answer: string;
}

function extractFaqs(raw: unknown): readonly FaqItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is Record<string, unknown> =>
        typeof item === "object" && item !== null,
    )
    .map((item) => ({
      question: typeof item.question === "string" ? item.question : "",
      answer: typeof item.answer === "string" ? item.answer : "",
    }))
    .filter((item) => item.question.length > 0);
}

export function FaqSection({ content }: FaqSectionProps) {
  const eyebrow = typeof content.eyebrow === "string" ? content.eyebrow : "FAQ";
  const heading = typeof content.heading === "string" ? content.heading : "";
  const items = extractFaqs(content.items);

  return (
    <section className="space-y-6">
      <SectionHeading eyebrow={eyebrow} heading={heading} />
      <div className="space-y-3">
        {items.map((item) => (
          <details
            key={item.question}
            className="rounded-xl border border-slate-200 bg-white p-5"
          >
            <summary className="cursor-pointer text-sm font-bold text-slate-900">
              {item.question}
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              {item.answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
