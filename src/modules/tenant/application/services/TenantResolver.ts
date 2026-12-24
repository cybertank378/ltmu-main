import { Result, type ResultError } from "@/core/base/Result";
import {
  isValidTenantSubdomainSlug,
  ROOT_PORTAL_DOMAIN,
} from "@/sections/dashboard/premiumBridge";

export type SubscriptionTier = "BASIC" | "PREMIUM" | "PRO";
export type SubscriptionStatus = "ACTIVE" | "EXPIRED" | "SUSPENDED";

export interface TenantSubscriptionRecord {
  readonly id: string;
  readonly masjidId: string;
  readonly subdomainSlug: string;
  readonly customDomain: string | null;
  readonly tier: SubscriptionTier;
  readonly status: SubscriptionStatus;
  readonly expiredAt: Date;
}

export interface TenantSubscriptionLookup {
  findBySubdomainSlug(slug: string): Promise<TenantSubscriptionRecord | null>;
  findByCustomDomain(domain: string): Promise<TenantSubscriptionRecord | null>;
}

export interface ResolvedTenantContext {
  readonly masjidId: string;
  readonly subdomainSlug: string;
  readonly tier: SubscriptionTier;
  readonly customDomain: string | null;
}

const SAFE_HOSTNAME_REGEX = /^[a-z0-9](?:[a-z0-9.-]{1,251}[a-z0-9])$/;

export function parseSafeHostname(rawHostHeader: string | null): string | null {
  if (!rawHostHeader) {
    return null;
  }
  const trimmed = rawHostHeader.trim().toLowerCase();
  // Reject Host Header Injection attempts (whitespace, slashes, commas, @, CRLF)
  if (/[\s/@,\\;]/.test(trimmed)) {
    return null;
  }
  const hostWithoutPort = trimmed.split(":")[0] ?? "";
  if (!SAFE_HOSTNAME_REGEX.test(hostWithoutPort)) {
    return null;
  }
  return hostWithoutPort;
}

const MAIN_PORTAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1", "[::1]"]);

export function extractTenantSubdomain(
  hostname: string,
  rootDomain = ROOT_PORTAL_DOMAIN,
): string | null {
  const normalizedHost = hostname.trim().toLowerCase().split(":")[0] ?? "";
  const normalizedRoot = rootDomain.trim().toLowerCase().split(":")[0] ?? "";
  if (
    !normalizedHost ||
    MAIN_PORTAL_HOSTS.has(normalizedHost) ||
    normalizedHost === normalizedRoot ||
    normalizedHost === `www.${normalizedRoot}`
  ) {
    return null;
  }
  const suffix = `.${normalizedRoot}`;
  if (!normalizedHost.endsWith(suffix)) {
    return null;
  }
  const slug = normalizedHost.slice(0, -suffix.length);
  // Disallow nested multi-level subdomains (e.g. a.b.ltmnukotatangerang.com)
  if (slug.includes(".")) {
    return null;
  }
  if (slug === "www") {
    return null;
  }
  return slug;
}

export class TenantResolver {
  private readonly lookup: TenantSubscriptionLookup;
  private readonly rootDomain: string;

  public constructor(
    lookup: TenantSubscriptionLookup,
    rootDomain = ROOT_PORTAL_DOMAIN,
  ) {
    this.lookup = lookup;
    this.rootDomain = rootDomain;
  }

  public async resolveFromHostHeader(
    rawHostHeader: string | null,
    now = new Date(),
  ): Promise<Result<ResolvedTenantContext, ResultError>> {
    const hostname = parseSafeHostname(rawHostHeader);
    if (!hostname) {
      return Result.fail({
        code: "INVALID_HOST_HEADER",
        statusCode: 400,
        message:
          "Header Host tidak valid atau terindikasi Host Header Injection.",
      });
    }

    let record: TenantSubscriptionRecord | null = null;
    const subdomainSlug = extractTenantSubdomain(hostname, this.rootDomain);

    if (subdomainSlug !== null) {
      if (!isValidTenantSubdomainSlug(subdomainSlug)) {
        return Result.fail({
          code: "RESERVED_OR_INVALID_SUBDOMAIN",
          statusCode: 404,
          message: `Subdomain "${subdomainSlug}" tidak diizinkan untuk tenant masjid.`,
        });
      }
      record = await this.lookup.findBySubdomainSlug(subdomainSlug);
    } else if (hostname !== this.rootDomain) {
      // Custom Domain resolution (Tier PRO / Masjid Jami)
      record = await this.lookup.findByCustomDomain(hostname);
      if (record && record.tier !== "PRO") {
        return Result.fail({
          code: "CUSTOM_DOMAIN_REQUIRES_PRO",
          statusCode: 403,
          message:
            "Custom domain hanya tersedia untuk paket Pro / Masjid Jami.",
        });
      }
    }

    if (!record) {
      return Result.fail({
        code: "TENANT_NOT_FOUND",
        statusCode: 404,
        message: "Subdomain masjid belum terdaftar pada ekosistem LTMNU.",
      });
    }

    if (record.tier === "BASIC") {
      return Result.fail({
        code: "TENANT_NOT_PREMIUM",
        statusCode: 403,
        message: "Layanan subdomain hanya aktif untuk paket Premium atau Pro.",
      });
    }

    if (
      record.status !== "ACTIVE" ||
      record.expiredAt.getTime() <= now.getTime()
    ) {
      return Result.fail({
        code: "TENANT_SUBSCRIPTION_EXPIRED",
        statusCode: 402,
        message:
          "Masa aktif langganan Premium masjid telah berakhir. Silakan perpanjang melalui Takmir Digital.",
      });
    }

    return Result.ok({
      masjidId: record.masjidId,
      subdomainSlug: record.subdomainSlug,
      tier: record.tier,
      customDomain: record.customDomain,
    });
  }
}
