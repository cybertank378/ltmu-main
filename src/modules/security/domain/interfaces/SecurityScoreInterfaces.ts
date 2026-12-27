import type {
  SecurityGrade,
  SecurityScoreReport,
} from "@/modules/security/domain/services/SecurityScoreEvaluator";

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

export interface ExternalScoreCardDTO {
  readonly id: string;
  readonly name: string;
  readonly category: string;
  readonly status: "ok" | "unavailable";
  readonly scoreLabel: string;
  readonly numericScore: number | null;
  readonly maxScore: number;
  readonly grade: SecurityGrade | null;
  readonly summary: string;
  readonly metrics?: ReadonlyArray<{
    readonly label: string;
    readonly value: string;
  }>;
}

export interface ExternalScoreProviderPort {
  fetchExternalScores(
    targetUrl: string,
  ): Promise<readonly ExternalScoreCardDTO[]>;
}

export interface SecurityScoreResponseDTO {
  readonly report: SecurityScoreReport;
  readonly externalScores: readonly ExternalScoreCardDTO[];
  readonly targetUrl: string;
  readonly checkedAtIso: string;
}
