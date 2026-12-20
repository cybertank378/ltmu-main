import type {
  ActivityFrequency,
  ActivityScheduleRecord,
  ActivityScheduleRepository,
} from "@/modules/program/domain/interfaces/ActivityScheduleInterfaces";

export interface ListActivitySchedulesInput {
  readonly frequency?: ActivityFrequency;
  readonly districtName?: string;
  readonly onlyActive?: boolean;
}

export class ListActivitySchedulesUseCase {
  private readonly scheduleRepository: ActivityScheduleRepository;

  public constructor(scheduleRepository: ActivityScheduleRepository) {
    this.scheduleRepository = scheduleRepository;
  }

  public async execute(
    input?: ListActivitySchedulesInput,
  ): Promise<readonly ActivityScheduleRecord[]> {
    const normalizedDistrict = input?.districtName?.trim();
    return this.scheduleRepository.list({
      frequency: input?.frequency,
      districtName:
        normalizedDistrict && normalizedDistrict !== "ALL"
          ? normalizedDistrict
          : undefined,
      onlyActive: input?.onlyActive,
    });
  }
}
