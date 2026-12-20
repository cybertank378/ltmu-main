export type ActivityFrequency = "DAILY" | "MONTHLY";

export interface ActivityScheduleRecord {
  readonly id: string;
  readonly programId: string | null;
  readonly title: string;
  readonly description: string | null;
  readonly frequency: ActivityFrequency;
  readonly districtName: string;
  readonly location: string;
  readonly startDate: Date;
  readonly endDate: Date | null;
  readonly timeLabel: string;
  readonly coverImageUrl: string | null;
  readonly coverImageAlt: string | null;
  readonly isActive: boolean;
  readonly updatedAt: Date;
}

export interface UpsertActivityScheduleData {
  readonly id?: string;
  readonly programId?: string | null;
  readonly title: string;
  readonly description?: string | null;
  readonly frequency: ActivityFrequency;
  readonly districtName: string;
  readonly location: string;
  readonly startDate: Date;
  readonly endDate?: Date | null;
  readonly timeLabel: string;
  readonly coverImageUrl?: string | null;
  readonly coverImageAlt?: string | null;
  readonly isActive: boolean;
}

export interface ListActivitySchedulesFilter {
  readonly frequency?: ActivityFrequency;
  readonly districtName?: string;
  readonly onlyActive?: boolean;
}

export interface ActivityScheduleRepository {
  list(
    filter?: ListActivitySchedulesFilter,
  ): Promise<readonly ActivityScheduleRecord[]>;
  findById(id: string): Promise<ActivityScheduleRecord | null>;
  upsert(data: UpsertActivityScheduleData): Promise<ActivityScheduleRecord>;
  deleteById(id: string): Promise<void>;
}
