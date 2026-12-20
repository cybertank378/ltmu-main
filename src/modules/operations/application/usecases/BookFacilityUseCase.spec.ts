import { describe, expect, it, vi } from "vitest";
import {
  BookFacilityUseCase,
  type FacilityBookingRepository,
} from "@/modules/operations/application/usecases/BookFacilityUseCase";
import type { AuditLoggerPort } from "@/security/auditLogger";
import type { AuthenticatedActor } from "@/security/Permissions";

describe("BookFacilityUseCase", () => {
  it("should book facility and record infaq kebersihan atomically into FinanceLedger", async () => {
    // Arrange
    const repository: FacilityBookingRepository = {
      hasOverlappingBooking: vi.fn().mockResolvedValue(false),
      createBookingWithLedger: vi.fn().mockResolvedValue({
        bookingId: "bkg-01",
        masjidId: "masjid-a",
        facilityName: "Aula Serbaguna",
        ledgerId: "ldg-infaq-01",
        status: "CONFIRMED",
      }),
    };
    const auditLogger: AuditLoggerPort = {
      record: vi.fn().mockResolvedValue(undefined),
    };
    const actor: AuthenticatedActor = {
      userId: "usr-masjid-a",
      role: "PengurusMasjid",
      masjidId: "masjid-a",
    };
    const useCase = new BookFacilityUseCase(repository, auditLogger);

    // Act
    const result = await useCase.execute({
      actor,
      payload: {
        masjidId: "masjid-a",
        facilityName: "Aula Serbaguna",
        bookerName: "Keluarga Bpk. Hendra",
        startTime: "2026-12-20T02:00:00.000Z",
        endTime: "2026-12-20T05:00:00.000Z",
        infaqAmount: 750000,
      },
    });

    // Assert
    expect(result.isSuccess).toBe(true);
    expect(result.getValue().ledgerId).toBe("ldg-infaq-01");
    expect(auditLogger.record).toHaveBeenCalledOnce();
  });
});
