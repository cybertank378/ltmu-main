export interface OrganizationTimelineRecord {
  readonly id: string;
  readonly yearLabel: string;
  readonly title: string;
  readonly description: string;
  readonly sortOrder: number;
  readonly isActive: boolean;
  readonly updatedAt: Date;
}

export interface UpsertOrganizationTimelineData {
  readonly id?: string;
  readonly yearLabel: string;
  readonly title: string;
  readonly description: string;
  readonly sortOrder: number;
  readonly isActive: boolean;
}

export interface OrganizationTimelineRepository {
  listAll(): Promise<readonly OrganizationTimelineRecord[]>;
  findById(id: string): Promise<OrganizationTimelineRecord | null>;
  upsert(
    data: UpsertOrganizationTimelineData,
  ): Promise<OrganizationTimelineRecord>;
  deleteById(id: string): Promise<void>;
}
