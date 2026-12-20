import { describe, expect, it, vi } from "vitest";
import { ListActivitySchedulesUseCase } from "../../../src/modules/program/application/usecases/ListActivitySchedulesUseCase";
import type {
  ActivityScheduleRecord,
  ActivityScheduleRepository,
} from "../../../src/modules/program/domain/interfaces/ActivityScheduleInterfaces";

describe("ListActivitySchedulesUseCase", () => {
  it("should pass frequency and specific districtName filter to repository", async () => {
    // Arrange
    const mockSchedules: readonly ActivityScheduleRecord[] = [
      {
        id: "sched-1",
        programId: null,
        title: "Kajian Kitab Kuning Rutin",
        description: "Pembinaan jamaah & takmir",
        frequency: "DAILY",
        districtName: "Cipondoh",
        location: "Masjid Jami Al-Ikhlas Cipondoh",
        startDate: new Date("2026-03-01T00:00:00.000Z"),
        endDate: null,
        timeLabel: "Ba'da Maghrib — Ust. Ahmad",
        coverImageUrl: null,
        coverImageAlt: null,
        isActive: true,
        updatedAt: new Date("2026-03-01T00:00:00.000Z"),
      },
    ];
    const repo: ActivityScheduleRepository = {
      list: vi.fn().mockResolvedValue(mockSchedules),
      findById: vi.fn(),
      upsert: vi.fn(),
      deleteById: vi.fn(),
    };
    const useCase = new ListActivitySchedulesUseCase(repo);

    // Act
    const result = await useCase.execute({
      frequency: "DAILY",
      districtName: "Cipondoh",
      onlyActive: true,
    });

    // Assert
    expect(repo.list).toHaveBeenCalledWith({
      frequency: "DAILY",
      districtName: "Cipondoh",
      onlyActive: true,
    });
    expect(result).toHaveLength(1);
    expect(result[0]?.districtName).toBe("Cipondoh");
  });

  it("should omit districtName filter when districtName is ALL", async () => {
    // Arrange
    const repo: ActivityScheduleRepository = {
      list: vi.fn().mockResolvedValue([]),
      findById: vi.fn(),
      upsert: vi.fn(),
      deleteById: vi.fn(),
    };
    const useCase = new ListActivitySchedulesUseCase(repo);

    // Act
    await useCase.execute({
      frequency: "MONTHLY",
      districtName: "ALL",
      onlyActive: true,
    });

    // Assert
    expect(repo.list).toHaveBeenCalledWith({
      frequency: "MONTHLY",
      districtName: undefined,
      onlyActive: true,
    });
  });
});
