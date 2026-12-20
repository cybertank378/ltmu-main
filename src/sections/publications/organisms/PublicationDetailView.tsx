import type { PublicationResponseDTO } from "@/modules/publications/domain/dto/PublicationDTO";
import { PublicationDetailCard } from "@/sections/publications/molecules/PublicationDetailCard";

interface PublicationDetailViewProps {
  readonly publication: PublicationResponseDTO;
}

export function PublicationDetailView({
  publication,
}: PublicationDetailViewProps) {
  return <PublicationDetailCard publication={publication} />;
}
