import type {
  AuthUpstreamClient,
  UpstreamResponse,
} from "@/modules/auth/domain/interfaces/AuthUpstreamClient";

export class TakmirAuthAdapter implements AuthUpstreamClient {
  private readonly baseUrl: string;
  private readonly timeoutMs: number;

  public constructor(baseUrl: string, timeoutMs = 10_000) {
    this.baseUrl = baseUrl.replace(/\/+$/, "");
    this.timeoutMs = timeoutMs;
  }

  public async get(
    endpoint: string,
    headers?: Record<string, string>,
  ): Promise<UpstreamResponse> {
    return this.request("GET", endpoint, undefined, headers);
  }

  public async post(
    endpoint: string,
    payload: Record<string, unknown>,
    headers?: Record<string, string>,
  ): Promise<UpstreamResponse> {
    return this.request("POST", endpoint, payload, headers);
  }

  private async request(
    method: "GET" | "POST",
    endpoint: string,
    payload?: Record<string, unknown>,
    headers?: Record<string, string>,
  ): Promise<UpstreamResponse> {
    const normalizedEndpoint = endpoint.startsWith("/")
      ? endpoint
      : `/${endpoint}`;
    const url = `${this.baseUrl}${normalizedEndpoint}`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const response = await fetch(url, {
        method,
        headers: {
          ...(method === "POST" ? { "Content-Type": "application/json" } : {}),
          Accept: "application/json",
          ...headers,
        },
        ...(method === "POST" ? { body: JSON.stringify(payload ?? {}) } : {}),
        signal: controller.signal,
        cache: "no-store",
      });

      const contentType = response.headers.get("content-type") ?? "";
      let body: unknown = null;

      if (contentType.includes("application/json")) {
        body = await response.json().catch(() => null);
      } else {
        const text = await response.text().catch(() => "");
        body = text.length > 0 ? { message: text } : null;
      }

      const setCookies =
        typeof response.headers.getSetCookie === "function"
          ? response.headers.getSetCookie()
          : [];

      return {
        status: response.status,
        ok: response.ok,
        body,
        setCookies,
      };
    } finally {
      clearTimeout(timer);
    }
  }
}
