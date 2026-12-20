import type { PublicationResponseDTO } from "@/modules/publications/domain/dto/PublicationDTO";
import { PublicationView } from "@/sections/publications/organisms/PublicationView";

interface PublicationSectionProps {
  readonly publications: readonly PublicationResponseDTO[];
}

export function PublicationSection({ publications }: PublicationSectionProps) {
  return <PublicationView publications={publications} />;
}
