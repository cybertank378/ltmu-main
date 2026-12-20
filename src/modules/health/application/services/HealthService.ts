import { logger } from "@/libs/logger";
import type { HealthRepositoryPort } from "@/modules/health/infrastructure/repo/HealthRepository";

export interface HealthCheckResult {
  readonly ok: boolean;
  readonly status: "ok" | "degraded";
  readonly database: "connected" | "disconnected";
  readonly latencyMs?: number;
  readonly timestamp: string;
}

export class HealthService {
  private readonly repository: HealthRepositoryPort;

  public constructor(repository: HealthRepositoryPort) {
    this.repository = repository;
  }

  public async check(): Promise<HealthCheckResult> {
    const startedAt = Date.now();
    try {
      await this.repository.pingDatabase();
      return {
        ok: true,
        status: "ok",
        database: "connected",
        latencyMs: Date.now() - startedAt,
        timestamp: new Date().toISOString(),
      };
    } catch (error: unknown) {
      logger.error("health_check_failed", { error });
      return {
        ok: false,
        status: "degraded",
        database: "disconnected",
        timestamp: new Date().toISOString(),
      };
    }
  }
}
