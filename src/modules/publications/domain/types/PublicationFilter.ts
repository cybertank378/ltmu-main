import type { PublicationStatus } from "@/modules/publications/domain/dto/PublicationDTO";

export interface PublicationFilter {
  readonly category?: string;
  readonly status?: PublicationStatus;
  readonly search?: string;
  readonly includeDeleted?: boolean;
}
