import { SecurityScoreService } from "@/modules/security/application/services/SecurityScoreService";
import { EvaluateSecurityScoreUseCase } from "@/modules/security/application/usecases/EvaluateSecurityScoreUseCase";
import { EnvSecurityConfigAdapter } from "@/modules/security/infrastructure/adapters/EnvSecurityConfigAdapter";
import { ExternalSecurityScoreAdapter } from "@/modules/security/infrastructure/adapters/ExternalSecurityScoreAdapter";
import { HttpSecurityHeaderProbeAdapter } from "@/modules/security/infrastructure/adapters/HttpSecurityHeaderProbeAdapter";
import { SecurityScoreController } from "@/modules/security/infrastructure/http/SecurityScoreController";

export function createSecurityScoreService(): SecurityScoreService {
  const headerProbe = new HttpSecurityHeaderProbeAdapter(5_000);
  const envProvider = new EnvSecurityConfigAdapter();
  const externalScoreProvider = new ExternalSecurityScoreAdapter();
  const useCase = new EvaluateSecurityScoreUseCase(
    headerProbe,
    envProvider,
    externalScoreProvider,
  );
  return new SecurityScoreService(useCase);
}

export function createSecurityScoreController(): SecurityScoreController {
  return new SecurityScoreController(createSecurityScoreService());
}
