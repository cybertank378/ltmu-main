import type {
  ListPriorityProgramsFilter,
  PriorityProgramRecord,
  PriorityProgramRepository,
} from "@/modules/program/domain/interfaces/PriorityProgramInterfaces";

export class ListPriorityProgramsUseCase {
  private readonly programRepository: PriorityProgramRepository;

  public constructor(programRepository: PriorityProgramRepository) {
    this.programRepository = programRepository;
  }

  public async execute(
    filter?: ListPriorityProgramsFilter,
  ): Promise<readonly PriorityProgramRecord[]> {
    return this.programRepository.list(filter);
  }
}
