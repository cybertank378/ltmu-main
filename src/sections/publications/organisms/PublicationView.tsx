"use client";

import { useState } from "react";
import type { PublicationResponseDTO } from "@/modules/publications/domain/dto/PublicationDTO";
import { usePublicationsApi } from "@/modules/publications/presentation/hooks/usePublicationsApi";
import { PublicationHeroView } from "@/sections/publications/molecules/PublicationHeroView";
import { PublicationTableView } from "@/sections/publications/molecules/PublicationTableView";

interface PublicationViewProps {
  readonly publications: readonly PublicationResponseDTO[];
}

export function PublicationView({ publications }: PublicationViewProps) {
  const { isLoading, softDeletePublication, restorePublication } =
    usePublicationsApi();
  const [items, setItems] =
    useState<readonly PublicationResponseDTO[]>(publications);

  async function handleSoftDelete(id: string) {
    const ok = await softDeletePublication(id);
    if (ok) {
      setItems((prev) => prev.filter((item) => item.id !== id));
    }
  }

  async function handleRestore(id: string) {
    const ok = await restorePublication(id);
    if (ok) {
      setItems((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, deletedAt: null } : item,
        ),
      );
    }
  }

  return (
    <div className="space-y-6">
      <PublicationHeroView totalCount={items.length} />
      <PublicationTableView
        items={items}
        isBusy={isLoading}
        onSoftDelete={handleSoftDelete}
        onRestore={handleRestore}
      />
    </div>
  );
}
