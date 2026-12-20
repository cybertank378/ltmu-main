import type { PublicationResponseDTO } from "@/modules/publications/domain/dto/PublicationDTO";
import { SectionHeading } from "@/sections/landing/atoms/SectionHeading";
import { PublicationGrid } from "@/sections/publications/organisms/PublicationGrid";

interface LatestNewsSectionProps {
  readonly content: Record<string, unknown>;
  readonly publications: readonly PublicationResponseDTO[];
}

export function LatestNewsSection({
  content,
  publications,
}: LatestNewsSectionProps) {
  const eyebrow =
    typeof content.eyebrow === "string" ? content.eyebrow : "Berita Terbaru";
  const heading = typeof content.heading === "string" ? content.heading : "";

  return (
    <section className="space-y-6">
      <SectionHeading eyebrow={eyebrow} heading={heading} />
      <PublicationGrid publications={publications} />
    </section>
  );
}
