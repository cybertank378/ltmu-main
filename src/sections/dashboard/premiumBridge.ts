const RESERVED_SUBDOMAINS = new Set([
  "www",
  "api",
  "admin",
  "takmirdigital",
  "mail",
  "smtp",
  "ftp",
  "cdn",
  "static",
  "auth",
  "sso",
]);

const SUBDOMAIN_SLUG_REGEX = /^[a-z0-9](?:[a-z0-9-]{1,61}[a-z0-9])?$/;

export const ROOT_PORTAL_DOMAIN = "ltmnukotatangerang.com";

export function isValidTenantSubdomainSlug(
  slug: string | null | undefined,
): boolean {
  if (!slug) {
    return false;
  }
  const normalized = slug.trim().toLowerCase();
  if (RESERVED_SUBDOMAINS.has(normalized)) {
    return false;
  }
  return SUBDOMAIN_SLUG_REGEX.test(normalized);
}

export function buildPremiumSubdomainUrl(
  slug: string | null | undefined,
): string | null {
  if (!isValidTenantSubdomainSlug(slug) || !slug) {
    return null;
  }
  const normalized = slug.trim().toLowerCase();
  return `https://${normalized}.${ROOT_PORTAL_DOMAIN}`;
}
