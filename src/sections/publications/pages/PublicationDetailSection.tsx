import type { PublicationResponseDTO } from "@/modules/publications/domain/dto/PublicationDTO";
import { PublicationDetailView } from "@/sections/publications/organisms/PublicationDetailView";

interface PublicationDetailSectionProps {
  readonly publication: PublicationResponseDTO;
}

export function PublicationDetailSection({
  publication,
}: PublicationDetailSectionProps) {
  return <PublicationDetailView publication={publication} />;
}
