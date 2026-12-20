import type {
  PublicationListFilter,
  PublicationRepository,
} from "@/modules/publications/domain/interfaces/PublicationRepository";

export type PublicationRepositoryPort = PublicationRepository;
export type PublicationFilterPort = PublicationListFilter;
