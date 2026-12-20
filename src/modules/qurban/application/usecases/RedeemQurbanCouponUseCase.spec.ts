import { describe, expect, it, vi } from "vitest";
import {
  generateQurbanCouponQrHash,
  type QurbanCouponRepository,
  RedeemQurbanCouponUseCase,
} from "@/modules/qurban/application/usecases/RedeemQurbanCouponUseCase";
import type { AuditLoggerPort } from "@/security/auditLogger";
import type { AuthenticatedActor } from "@/security/Permissions";

describe("RedeemQurbanCouponUseCase", () => {
  it("should redeem a valid QR coupon once and reject any duplicate scan atomically", async () => {
    // Arrange
    const qrHash = generateQurbanCouponQrHash(
      "masjid-a",
      "qrb-01",
      1448,
      "secret-qurban-key",
    );
    const repository: QurbanCouponRepository = {
      findByQrHash: vi
        .fn()
        .mockResolvedValueOnce({
          id: "qrb-01",
          masjidId: "masjid-a",
          participantName: "H. Ahmad Fauzi",
          groupCode: "SAPI-01",
          couponQrHash: qrHash,
          status: "SLAUGHTERED",
          redeemedAt: null,
        })
        .mockResolvedValueOnce({
          id: "qrb-01",
          masjidId: "masjid-a",
          participantName: "H. Ahmad Fauzi",
          groupCode: "SAPI-01",
          couponQrHash: qrHash,
          status: "DISTRIBUTED",
          redeemedAt: new Date("2026-12-14T10:00:00.000Z"),
        }),
      atomicRedeem: vi.fn().mockResolvedValue({
        id: "qrb-01",
        masjidId: "masjid-a",
        participantName: "H. Ahmad Fauzi",
        groupCode: "SAPI-01",
        couponQrHash: qrHash,
        status: "DISTRIBUTED",
        redeemedAt: new Date("2026-12-14T10:00:00.000Z"),
      }),
    };
    const auditLogger: AuditLoggerPort = {
      record: vi.fn().mockResolvedValue(undefined),
    };
    const actor: AuthenticatedActor = {
      userId: "usr-panitia-a",
      role: "PengurusMasjid",
      masjidId: "masjid-a",
    };
    const useCase = new RedeemQurbanCouponUseCase(repository, auditLogger);

    // Act
    const firstScan = await useCase.execute({ actor, couponQrHash: qrHash });
    const secondScan = await useCase.execute({ actor, couponQrHash: qrHash });

    // Assert
    expect(firstScan.isSuccess).toBe(true);
    expect(firstScan.getValue().status).toBe("DISTRIBUTED");
    expect(secondScan.isFailure).toBe(true);
    expect(secondScan.getError().code).toBe("COUPON_ALREADY_REDEEMED");
    expect(secondScan.getError().statusCode).toBe(409);
    expect(auditLogger.record).toHaveBeenCalledOnce();
  });

  it("should reject concurrent atomic redemption when atomicRedeem returns null", async () => {
    // Arrange
    const qrHash = generateQurbanCouponQrHash(
      "masjid-a",
      "qrb-02",
      1448,
      "secret-qurban-key",
    );
    const repository: QurbanCouponRepository = {
      findByQrHash: vi.fn().mockResolvedValue({
        id: "qrb-02",
        masjidId: "masjid-a",
        participantName: "Bpk. Rahmat",
        groupCode: "KAMBING-03",
        couponQrHash: qrHash,
        status: "SLAUGHTERED",
        redeemedAt: null,
      }),
      atomicRedeem: vi.fn().mockResolvedValue(null),
    };
    const auditLogger: AuditLoggerPort = {
      record: vi.fn().mockResolvedValue(undefined),
    };
    const actor: AuthenticatedActor = {
      userId: "usr-panitia-a",
      role: "PengurusMasjid",
      masjidId: "masjid-a",
    };
    const useCase = new RedeemQurbanCouponUseCase(repository, auditLogger);

    // Act
    const result = await useCase.execute({ actor, couponQrHash: qrHash });

    // Assert
    expect(result.isFailure).toBe(true);
    expect(result.getError().code).toBe("COUPON_ALREADY_REDEEMED");
    expect(result.getError().statusCode).toBe(409);
  });
});
