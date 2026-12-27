import type {
  SecurityEnvProviderPort,
  SecurityHeaderProbePort,
  SecurityScoreResponseDTO,
} from "@/modules/security/domain/interfaces/SecurityScoreInterfaces";
import { evaluateSecurityScore } from "@/modules/security/domain/services/SecurityScoreEvaluator";

export class EvaluateSecurityScoreUseCase {
  private readonly headerProbe: SecurityHeaderProbePort;
  private readonly envProvider: SecurityEnvProviderPort;

  public constructor(
    headerProbe: SecurityHeaderProbePort,
    envProvider: SecurityEnvProviderPort,
  ) {
    this.headerProbe = headerProbe;
    this.envProvider = envProvider;
  }

  public async execute(targetUrl: string): Promise<SecurityScoreResponseDTO> {
    const [probe, envSnapshot] = await Promise.all([
      this.headerProbe.probe(targetUrl),
      Promise.resolve(this.envProvider.getSnapshot()),
    ]);

    const report = evaluateSecurityScore({
      headersAvailable: probe.headersAvailable,
      headers: probe.headers,
      hasStrongSessionSecret: envSnapshot.hasStrongSessionSecret,
      hasStrongJwtSecret: envSnapshot.hasStrongJwtSecret,
      ssoCookieSecure: envSnapshot.ssoCookieSecure,
      isProduction: envSnapshot.isProduction,
    });

    return {
      report,
      targetUrl,
      checkedAtIso: new Date().toISOString(),
    };
  }
}
