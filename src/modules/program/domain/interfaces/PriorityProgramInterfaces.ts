export type PriorityProgramStatus = "ONGOING" | "UPCOMING" | "COMPLETED";

export interface PriorityProgramRecord {
  readonly id: string;
  readonly title: string;
  readonly slug: string;
  readonly summary: string;
  readonly descriptionJson: unknown;
  readonly status: PriorityProgramStatus;
  readonly progressPercent: number;
  readonly targetDistrict: string;
  readonly coverImageUrl: string | null;
  readonly coverImageAlt: string | null;
  readonly sortOrder: number;
  readonly isPublished: boolean;
  readonly updatedAt: Date;
}

export interface UpsertPriorityProgramData {
  readonly id?: string;
  readonly title: string;
  readonly slug: string;
  readonly summary: string;
  readonly descriptionJson?: unknown;
  readonly status: PriorityProgramStatus;
  readonly progressPercent: number;
  readonly targetDistrict: string;
  readonly coverImageUrl?: string | null;
  readonly coverImageAlt?: string | null;
  readonly sortOrder: number;
  readonly isPublished: boolean;
}

export interface ListPriorityProgramsFilter {
  readonly status?: PriorityProgramStatus;
  readonly onlyPublished?: boolean;
}

export interface PriorityProgramRepository {
  list(
    filter?: ListPriorityProgramsFilter,
  ): Promise<readonly PriorityProgramRecord[]>;
  findById(id: string): Promise<PriorityProgramRecord | null>;
  findBySlug(slug: string): Promise<PriorityProgramRecord | null>;
  upsert(data: UpsertPriorityProgramData): Promise<PriorityProgramRecord>;
  deleteById(id: string): Promise<void>;
}
