import { NextResponse } from "next/server";
import { BaseController } from "@/core/base/BaseController";
import type { HealthService } from "@/modules/health/application/services/HealthService";

export class HealthController extends BaseController {
  private readonly service: HealthService;

  public constructor(service: HealthService) {
    super();
    this.service = service;
  }

  public async check(): Promise<NextResponse> {
    const result = await this.service.check();
    return NextResponse.json(
      {
        status: result.status,
        database: result.database,
        ...(result.latencyMs !== undefined
          ? { latencyMs: result.latencyMs }
          : {}),
        timestamp: result.timestamp,
      },
      { status: result.ok ? 200 : 503 },
    );
  }
}
