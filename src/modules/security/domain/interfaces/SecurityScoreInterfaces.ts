import type { SecurityScoreReport } from "@/modules/security/domain/services/SecurityScoreEvaluator";

export interface SecurityHeaderProbeResult {
  readonly headersAvailable: boolean;
  readonly headers: Readonly<Record<string, string | null>>;
}

export interface SecurityHeaderProbePort {
  probe(targetUrl: string): Promise<SecurityHeaderProbeResult>;
}

export interface SecurityEnvConfigSnapshot {
  readonly hasStrongSessionSecret: boolean;
  readonly hasStrongJwtSecret: boolean;
  readonly ssoCookieSecure: boolean;
  readonly isProduction: boolean;
}

export interface SecurityEnvProviderPort {
  getSnapshot(): SecurityEnvConfigSnapshot;
}

export interface SecurityScoreResponseDTO {
  readonly report: SecurityScoreReport;
  readonly targetUrl: string;
  readonly checkedAtIso: string;
}
