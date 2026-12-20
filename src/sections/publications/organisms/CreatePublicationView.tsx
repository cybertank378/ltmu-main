"use client";

import type { CreatePublicationInput } from "@/modules/publications/domain/dto/PublicationDTO";
import { usePublicationsApi } from "@/modules/publications/presentation/hooks/usePublicationsApi";
import { PublicationFormView } from "@/sections/publications/molecules/PublicationFormView";

interface CreatePublicationViewProps {
  readonly authorUserId: string;
}

export function CreatePublicationView({
  authorUserId,
}: CreatePublicationViewProps) {
  const { createPublication } = usePublicationsApi();

  async function handleCreate(input: CreatePublicationInput) {
    await createPublication(input);
  }

  return (
    <PublicationFormView
      authorUserId={authorUserId}
      submitLabel="Simpan Publikasi"
      onSubmit={handleCreate}
    />
  );
}
