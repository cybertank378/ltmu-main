import { BaseUseCase } from "@/core/base/BaseUseCase";
import { Result, type ResultError } from "@/core/base/Result";
import type { AuditLoggerPort } from "@/security/auditLogger";
import type { AuthenticatedActor } from "@/security/Permissions";
import { validateAuthorization } from "@/security/validateAuthorization";

export interface FacilityBookingInput {
  readonly masjidId: string;
  readonly facilityName: string;
  readonly bookerName: string;
  readonly startTime: string;
  readonly endTime: string;
  readonly infaqAmount: number;
}

export interface FacilityBookingOutput {
  readonly bookingId: string;
  readonly masjidId: string;
  readonly facilityName: string;
  readonly ledgerId: string | null;
  readonly status: "CONFIRMED";
}

export interface FacilityBookingRepository {
  hasOverlappingBooking(
    masjidId: string,
    facilityName: string,
    startTime: Date,
    endTime: Date,
  ): Promise<boolean>;
  createBookingWithLedger(params: {
    readonly masjidId: string;
    readonly facilityName: string;
    readonly bookerName: string;
    readonly startTime: Date;
    readonly endTime: Date;
    readonly infaqAmount: number;
    readonly recordedByUserId: string;
  }): Promise<FacilityBookingOutput>;
}

export interface BookFacilityCommand {
  readonly actor: AuthenticatedActor | null;
  readonly payload: FacilityBookingInput;
}

export class BookFacilityUseCase extends BaseUseCase<
  BookFacilityCommand,
  FacilityBookingOutput
> {
  private readonly repository: FacilityBookingRepository;
  private readonly auditLogger: AuditLoggerPort;

  public constructor(
    repository: FacilityBookingRepository,
    auditLogger: AuditLoggerPort,
  ) {
    super();
    this.repository = repository;
    this.auditLogger = auditLogger;
  }

  public async execute(
    input: BookFacilityCommand,
  ): Promise<Result<FacilityBookingOutput, ResultError>> {
    const auth = validateAuthorization(input.actor, "finance:record", {
      targetMasjidId: input.payload.masjidId,
    });
    if (auth.isFailure || !input.actor) {
      return Result.fail(
        auth.isFailure
          ? auth.getError()
          : { code: "UNAUTHORIZED", statusCode: 401, message: "Unauthorized." },
      );
    }

    const start = new Date(input.payload.startTime);
    const end = new Date(input.payload.endTime);
    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime()) ||
      start.getTime() >= end.getTime()
    ) {
      return Result.fail({
        code: "VALIDATION_ERROR",
        statusCode: 422,
        message: "Rentang waktu reservasi fasilitas tidak valid.",
      });
    }

    const overlaps = await this.repository.hasOverlappingBooking(
      input.payload.masjidId,
      input.payload.facilityName.trim(),
      start,
      end,
    );
    if (overlaps) {
      return Result.fail({
        code: "CONFLICT",
        statusCode: 409,
        message: "Fasilitas sudah dipesan pada rentang waktu tersebut.",
      });
    }

    const created = await this.repository.createBookingWithLedger({
      masjidId: input.payload.masjidId,
      facilityName: input.payload.facilityName.trim(),
      bookerName: input.payload.bookerName.trim(),
      startTime: start,
      endTime: end,
      infaqAmount: Math.max(0, input.payload.infaqAmount),
      recordedByUserId: input.actor.userId,
    });

    await this.auditLogger.record({
      actorUserId: input.actor.userId,
      masjidId: input.payload.masjidId,
      action: "FACILITY_BOOKED",
      resource: "FacilityBooking",
      resourceId: created.bookingId,
      ipAddress: input.actor.ipAddress,
      metadata: {
        facilityName: created.facilityName,
        ledgerId: created.ledgerId,
        infaqAmount: input.payload.infaqAmount,
      },
    });

    return Result.ok(created);
  }
}
