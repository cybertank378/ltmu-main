import type {
  CreatePublicationInput,
  PublicationResponseDTO,
} from "@/modules/publications/domain/dto/PublicationDTO";
import { EditPublicationView } from "@/sections/publications/organisms/EditPublicationView";

interface EditPublicationSectionProps {
  readonly publication: PublicationResponseDTO;
  readonly onSave: (input: CreatePublicationInput) => Promise<void>;
}

export function EditPublicationSection({
  publication,
  onSave,
}: EditPublicationSectionProps) {
  return <EditPublicationView publication={publication} onSave={onSave} />;
}
