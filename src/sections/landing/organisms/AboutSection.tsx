import { SectionHeading } from "@/sections/landing/atoms/SectionHeading";

interface AboutSectionProps {
  readonly content: Record<string, unknown>;
}

export function AboutSection({ content }: AboutSectionProps) {
  const eyebrow =
    typeof content.eyebrow === "string" ? content.eyebrow : "Tentang Kami";
  const heading = typeof content.heading === "string" ? content.heading : "";
  const body = typeof content.body === "string" ? content.body : "";
  const highlights = Array.isArray(content.highlights)
    ? content.highlights.filter(
        (item): item is string => typeof item === "string",
      )
    : [];

  return (
    <section className="grid grid-cols-1 gap-8 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-7">
        <SectionHeading eyebrow={eyebrow} heading={heading} subtitle={body} />
      </div>
      <ul className="space-y-3 lg:col-span-5">
        {highlights.map((item) => (
          <li
            key={item}
            className="rounded-xl border border-ltmnu-100 bg-ltmnu-50/70 px-4 py-3 text-sm font-semibold text-ltmnu-950"
          >
            ✓ {item}
          </li>
        ))}
      </ul>
    </section>
  );
}
