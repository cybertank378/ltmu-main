"use client";

import type {
  CreatePublicationInput,
  PublicationResponseDTO,
} from "@/modules/publications/domain/dto/PublicationDTO";
import { PublicationFormView } from "@/sections/publications/molecules/PublicationFormView";

interface EditPublicationViewProps {
  readonly publication: PublicationResponseDTO;
  readonly onSave: (input: CreatePublicationInput) => Promise<void>;
}

export function EditPublicationView({
  publication,
  onSave,
}: EditPublicationViewProps) {
  return (
    <PublicationFormView
      authorUserId={publication.authorUserId}
      initialValues={{
        title: publication.title,
        category: publication.category,
        excerpt: publication.excerpt,
        content: publication.content,
        status: publication.status,
      }}
      submitLabel="Perbarui Publikasi"
      onSubmit={onSave}
    />
  );
}
