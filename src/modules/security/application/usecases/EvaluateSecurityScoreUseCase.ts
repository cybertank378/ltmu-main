import type {
  ExternalScoreCardDTO,
  ExternalScoreProviderPort,
  SecurityEnvProviderPort,
  SecurityHeaderProbePort,
  SecurityScoreResponseDTO,
} from "@/modules/security/domain/interfaces/SecurityScoreInterfaces";
import {
  evaluateSecurityScore,
  type SecurityGrade,
} from "@/modules/security/domain/services/SecurityScoreEvaluator";

function buildHeaderGradeCard(
  headersAvailable: boolean,
  headers: Readonly<Record<string, string | null>>,
): ExternalScoreCardDTO {
  const keys = [
    "strict-transport-security",
    "content-security-policy",
    "x-content-type-options",
    "x-frame-options",
    "referrer-policy",
    "permissions-policy",
  ];
  const present = keys.filter((k) => Boolean(headers[k]?.trim())).length;
  const score = headersAvailable
    ? Math.round((present / keys.length) * 100)
    : 0;
  const grade: SecurityGrade =
    present === 6
      ? "A+"
      : present === 5
        ? "A"
        : present === 4
          ? "B"
          : present === 3
            ? "C"
            : present >= 1
              ? "D"
              : "F";

  return {
    id: "security-headers-rubric",
    name: "Security Headers",
    category: "Evaluasi Langsung Header",
    status: headersAvailable ? "ok" : "unavailable",
    scoreLabel: headersAvailable ? `${present}/${keys.length}` : "—",
    numericScore: headersAvailable ? score : null,
    maxScore: 100,
    grade: headersAvailable ? grade : null,
    summary: headersAvailable
      ? `${present} dari ${keys.length} header keamanan utama terpasang.`
      : "Header live belum dapat diakses dari server ini.",
  };
}

function buildTlsStatusCard(
  targetUrl: string,
  headersAvailable: boolean,
  headers: Readonly<Record<string, string | null>>,
): ExternalScoreCardDTO {
  const isHttps = targetUrl.toLowerCase().startsWith("https://");
  const hasHsts = Boolean(headers["strict-transport-security"]?.trim());
  const hasPreload = Boolean(
    headers["strict-transport-security"]?.toLowerCase().includes("preload"),
  );
  const numericScore = isHttps ? (hasPreload ? 100 : hasHsts ? 90 : 75) : 0;
  const grade: SecurityGrade = isHttps
    ? hasPreload
      ? "A+"
      : hasHsts
        ? "A"
        : "B"
    : "F";

  return {
    id: "tls-https",
    name: "HTTPS & TLS Posture",
    category: "Enkripsi Transport",
    status: headersAvailable || isHttps ? "ok" : "unavailable",
    scoreLabel: isHttps ? (hasHsts ? "HTTPS + HSTS" : "HTTPS") : "HTTP",
    numericScore,
    maxScore: 100,
    grade,
    summary: isHttps
      ? hasPreload
        ? "Koneksi HTTPS aktif dengan HSTS Preload."
        : hasHsts
          ? "Koneksi HTTPS aktif dengan header HSTS."
          : "HTTPS aktif, disarankan menambahkan HSTS."
      : "Target URL tidak menggunakan HTTPS.",
  };
}

export class EvaluateSecurityScoreUseCase {
  private readonly headerProbe: SecurityHeaderProbePort;
  private readonly envProvider: SecurityEnvProviderPort;
  private readonly externalScoreProvider?: ExternalScoreProviderPort;

  public constructor(
    headerProbe: SecurityHeaderProbePort,
    envProvider: SecurityEnvProviderPort,
    externalScoreProvider?: ExternalScoreProviderPort,
  ) {
    this.headerProbe = headerProbe;
    this.envProvider = envProvider;
    this.externalScoreProvider = externalScoreProvider;
  }

  public async execute(targetUrl: string): Promise<SecurityScoreResponseDTO> {
    const [probe, envSnapshot, remoteScores] = await Promise.all([
      this.headerProbe.probe(targetUrl),
      Promise.resolve(this.envProvider.getSnapshot()),
      this.externalScoreProvider
        ? this.externalScoreProvider.fetchExternalScores(targetUrl)
        : Promise.resolve([] as readonly ExternalScoreCardDTO[]),
    ]);

    const report = evaluateSecurityScore({
      headersAvailable: probe.headersAvailable,
      headers: probe.headers,
      hasStrongSessionSecret: envSnapshot.hasStrongSessionSecret,
      hasStrongJwtSecret: envSnapshot.hasStrongJwtSecret,
      ssoCookieSecure: envSnapshot.ssoCookieSecure,
      isProduction: envSnapshot.isProduction,
    });

    const localSummaryCards: readonly ExternalScoreCardDTO[] = [
      buildHeaderGradeCard(probe.headersAvailable, probe.headers),
      buildTlsStatusCard(targetUrl, probe.headersAvailable, probe.headers),
    ];

    return {
      report,
      externalScores: [...remoteScores, ...localSummaryCards],
      targetUrl,
      checkedAtIso: new Date().toISOString(),
    };
  }
}
