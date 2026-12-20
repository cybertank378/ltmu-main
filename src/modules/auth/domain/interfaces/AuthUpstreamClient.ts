export interface UpstreamResponse {
  readonly status: number;
  readonly ok: boolean;
  readonly body: unknown;
  readonly setCookies?: readonly string[];
}

export interface AuthUpstreamClient {
  get?(
    endpoint: string,
    headers?: Record<string, string>,
  ): Promise<UpstreamResponse>;
  post(
    endpoint: string,
    payload: Record<string, unknown>,
    headers?: Record<string, string>,
  ): Promise<UpstreamResponse>;
}
