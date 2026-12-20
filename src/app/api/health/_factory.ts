import { HealthService } from "@/modules/health/application/services/HealthService";
import { HealthController } from "@/modules/health/infrastructure/http/HealthController";
import { HealthRepository } from "@/modules/health/infrastructure/repo/HealthRepository";

export function createHealthController(): HealthController {
  const repository = new HealthRepository();
  const service = new HealthService(repository);
  return new HealthController(service);
}
