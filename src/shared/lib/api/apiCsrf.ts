export const CSRF_COOKIE_NAME = "ltmnu_csrf_token";
export const CSRF_HEADER_NAME = "x-csrf-token";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

function addHostFromUrl(target: Set<string>, rawUrl: string | undefined): void {
  if (!rawUrl) {
    return;
  }
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.host) {
      target.add(parsed.host.toLowerCase());
    }
  } catch {
    // Ignore malformed environment URL
  }
}

function getAllowedHosts(request: Request): Set<string> {
  const allowed = new Set<string>();
  const hostHeader = request.headers.get("host")?.trim();
  if (hostHeader) {
    allowed.add(hostHeader.toLowerCase());
  }
  addHostFromUrl(allowed, process.env.NEXT_PUBLIC_PORTAL_URL);
  return allowed;
}

function isHostAllowed(host: string, allowedHosts: Set<string>): boolean {
  const normalized = host.toLowerCase();
  if (allowedHosts.has(normalized)) {
    return true;
  }
  const cookieDomain = process.env.SSO_COOKIE_DOMAIN?.trim().toLowerCase();
  if (cookieDomain?.startsWith(".")) {
    const bareDomain = cookieDomain.slice(1);
    return normalized === bareDomain || normalized.endsWith(cookieDomain);
  }
  return false;
}

export function isAllowedMutationOrigin(request: Request): boolean {
  if (SAFE_METHODS.has(request.method.toUpperCase())) {
    return true;
  }

  if (request.headers.get("sec-fetch-site") === "cross-site") {
    return false;
  }

  const allowedHosts = getAllowedHosts(request);

  const originHeader = request.headers.get("origin");
  if (originHeader) {
    if (allowedHosts.size === 0) {
      return false;
    }
    try {
      const parsedOrigin = new URL(originHeader);
      return isHostAllowed(parsedOrigin.host, allowedHosts);
    } catch {
      return false;
    }
  }

  const refererHeader = request.headers.get("referer");
  if (refererHeader) {
    if (allowedHosts.size === 0) {
      return false;
    }
    try {
      const parsedReferer = new URL(refererHeader);
      return isHostAllowed(parsedReferer.host, allowedHosts);
    } catch {
      return false;
    }
  }

  return true;
}

export function verifyDoubleSubmitCsrf(
  cookieToken: string | undefined,
  headerToken: string | null,
): boolean {
  if (!cookieToken || !headerToken) {
    return false;
  }
  if (cookieToken.length < 16 || cookieToken.length !== headerToken.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < cookieToken.length; i += 1) {
    diff |= cookieToken.charCodeAt(i) ^ headerToken.charCodeAt(i);
  }
  return diff === 0;
}
