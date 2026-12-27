import type {
  SecurityHeaderProbePort,
  SecurityHeaderProbeResult,
} from "@/modules/security/domain/interfaces/SecurityScoreInterfaces";

const INSPECTED_HEADERS = [
  "strict-transport-security",
  "content-security-policy",
  "x-content-type-options",
  "x-frame-options",
  "referrer-policy",
  "permissions-policy",
  "x-powered-by",
  "x-nextjs-cache",
  "x-nextjs-prerender",
  "x-nextjs-stale-time",
] as const;

export class HttpSecurityHeaderProbeAdapter implements SecurityHeaderProbePort {
  private readonly timeoutMs: number;

  public constructor(timeoutMs = 5_000) {
    this.timeoutMs = timeoutMs;
  }

  public async probe(targetUrl: string): Promise<SecurityHeaderProbeResult> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const response = await fetch(targetUrl, {
        method: "HEAD",
        cache: "no-store",
        redirect: "follow",
        signal: controller.signal,
      });

      const headers: Record<string, string | null> = {};
      for (const headerName of INSPECTED_HEADERS) {
        headers[headerName] = response.headers.get(headerName);
      }

      return { headersAvailable: true, headers };
    } catch {
      return { headersAvailable: false, headers: {} };
    } finally {
      clearTimeout(timer);
    }
  }
}
