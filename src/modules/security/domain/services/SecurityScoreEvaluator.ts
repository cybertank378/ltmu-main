export type SecurityCheckStatus = "pass" | "warn" | "fail";
export type SecurityCheckCategory = "headers" | "config";
export type SecurityGrade = "A+" | "A" | "B" | "C" | "D" | "F";

export interface SecurityCheckResult {
  readonly id: string;
  readonly category: SecurityCheckCategory;
  readonly title: string;
  readonly status: SecurityCheckStatus;
  readonly points: number;
  readonly maxPoints: number;
  readonly detail: string;
  readonly recommendation?: string;
}

export interface SecurityRuntimeInput {
  readonly headersAvailable: boolean;
  readonly headers: Readonly<Record<string, string | null>>;
  readonly hasStrongSessionSecret: boolean;
  readonly hasStrongJwtSecret: boolean;
  readonly ssoCookieSecure: boolean;
  readonly isProduction: boolean;
}

export interface SecurityScoreReport {
  readonly score: number;
  readonly maxScore: number;
  readonly grade: SecurityGrade;
  readonly passedCount: number;
  readonly warnedCount: number;
  readonly failedCount: number;
  readonly checks: readonly SecurityCheckResult[];
}

function getHeader(
  headers: Readonly<Record<string, string | null>>,
  name: string,
): string | null {
  const lower = name.toLowerCase();
  for (const [key, value] of Object.entries(headers)) {
    if (key.toLowerCase() === lower) {
      return value ? value.trim() : null;
    }
  }
  return null;
}

function computeGrade(score: number): SecurityGrade {
  if (score >= 95) return "A+";
  if (score >= 85) return "A";
  if (score >= 75) return "B";
  if (score >= 60) return "C";
  if (score >= 45) return "D";
  return "F";
}

function extractCspDirective(csp: string, directive: string): string {
  const lowerDirective = directive.toLowerCase();
  const parts = csp.split(";");
  for (const part of parts) {
    const trimmed = part.trim();
    const lower = trimmed.toLowerCase();
    if (lower === lowerDirective || lower.startsWith(`${lowerDirective} `)) {
      return lower;
    }
  }
  return "";
}

function evaluateCspCheck(
  headersAvailable: boolean,
  csp: string | null,
): SecurityCheckResult {
  if (!headersAvailable) {
    return {
      id: "csp",
      category: "headers",
      title: "Content-Security-Policy (CSP)",
      status: "warn",
      points: 0,
      maxPoints: 20,
      detail: "Header live belum dapat diakses dari server ini.",
    };
  }

  if (!csp) {
    return {
      id: "csp",
      category: "headers",
      title: "Content-Security-Policy (CSP)",
      status: "fail",
      points: 0,
      maxPoints: 20,
      detail: "Header CSP tidak ditemukan.",
      recommendation: "Konfigurasikan Content-Security-Policy di src/proxy.ts.",
    };
  }

  const scriptSrc = extractCspDirective(csp, "script-src");
  const hasUnsafeEval =
    scriptSrc.includes("'unsafe-eval'") || csp.includes("'unsafe-eval'");
  const hasUnsafeInlineScript = scriptSrc.includes("'unsafe-inline'");

  if (hasUnsafeEval || hasUnsafeInlineScript) {
    const issues: string[] = [];
    if (hasUnsafeEval) issues.push("'unsafe-eval'");
    if (hasUnsafeInlineScript) issues.push("'unsafe-inline' pada script-src");

    return {
      id: "csp",
      category: "headers",
      title: "Content-Security-Policy (CSP)",
      status: "warn",
      points: 10,
      maxPoints: 20,
      detail: `CSP aktif namun masih mengizinkan ${issues.join(" dan ")}.`,
      recommendation: hasUnsafeInlineScript
        ? "Gunakan CSP berbasis nonce ('nonce-...' 'strict-dynamic') di src/proxy.ts dan hapus 'unsafe-inline' dari script-src."
        : "Hapus 'unsafe-eval' dari script-src pada mode produksi.",
    };
  }

  return {
    id: "csp",
    category: "headers",
    title: "Content-Security-Policy (CSP)",
    status: "pass",
    points: 20,
    maxPoints: 20,
    detail: "CSP ketat aktif membatasi sumber script, img, dan koneksi.",
  };
}

export function evaluateSecurityScore(
  input: SecurityRuntimeInput,
): SecurityScoreReport {
  const hsts = getHeader(input.headers, "strict-transport-security");
  const csp = getHeader(input.headers, "content-security-policy");
  const nosniff = getHeader(input.headers, "x-content-type-options");
  const frameOptions = getHeader(input.headers, "x-frame-options");
  const referrerPolicy = getHeader(input.headers, "referrer-policy");
  const permissionsPolicy = getHeader(input.headers, "permissions-policy");

  const leakedHeaders: string[] = [];
  for (const forbidden of [
    "x-powered-by",
    "x-nextjs-cache",
    "x-nextjs-prerender",
    "x-nextjs-stale-time",
  ]) {
    const value = getHeader(input.headers, forbidden);
    if (value && value.length > 0) {
      leakedHeaders.push(forbidden);
    }
  }

  const checks: SecurityCheckResult[] = [
    {
      id: "hsts",
      category: "headers",
      title: "Strict-Transport-Security (HSTS)",
      status: !input.headersAvailable
        ? "warn"
        : hsts?.includes("max-age=")
          ? "pass"
          : "fail",
      points:
        !input.headersAvailable || !hsts
          ? 0
          : hsts.includes("max-age=")
            ? 15
            : 5,
      maxPoints: 15,
      detail: !input.headersAvailable
        ? "Header live belum dapat diakses dari server ini."
        : hsts
          ? "HSTS aktif memaksa koneksi HTTPS."
          : "Header HSTS belum terpasang pada response.",
      recommendation:
        !hsts && input.headersAvailable
          ? "Aktifkan Strict-Transport-Security minimal max-age=31536000; includeSubDomains."
          : undefined,
    },
    evaluateCspCheck(input.headersAvailable, csp),
    {
      id: "nosniff",
      category: "headers",
      title: "X-Content-Type-Options",
      status: !input.headersAvailable
        ? "warn"
        : nosniff?.toLowerCase() === "nosniff"
          ? "pass"
          : "fail",
      points:
        input.headersAvailable && nosniff?.toLowerCase() === "nosniff" ? 10 : 0,
      maxPoints: 10,
      detail: !input.headersAvailable
        ? "Header live belum dapat diakses."
        : nosniff?.toLowerCase() === "nosniff"
          ? "Nilai nosniff aktif mencegah MIME-type sniffing."
          : "Header X-Content-Type-Options belum disetel ke nosniff.",
      recommendation:
        input.headersAvailable && nosniff?.toLowerCase() !== "nosniff"
          ? "Setel X-Content-Type-Options: nosniff."
          : undefined,
    },
    {
      id: "frame-options",
      category: "headers",
      title: "X-Frame-Options (Anti-Clickjacking)",
      status: !input.headersAvailable
        ? "warn"
        : frameOptions &&
            ["DENY", "SAMEORIGIN"].includes(frameOptions.toUpperCase())
          ? "pass"
          : "fail",
      points:
        input.headersAvailable &&
        frameOptions &&
        ["DENY", "SAMEORIGIN"].includes(frameOptions.toUpperCase())
          ? 10
          : 0,
      maxPoints: 10,
      detail: !input.headersAvailable
        ? "Header live belum dapat diakses."
        : frameOptions
          ? `Aktif dengan kebijakan ${frameOptions}.`
          : "Header X-Frame-Options tidak ditemukan.",
      recommendation:
        !frameOptions && input.headersAvailable
          ? "Setel X-Frame-Options: DENY atau SAMEORIGIN."
          : undefined,
    },
    {
      id: "referrer-policy",
      category: "headers",
      title: "Referrer-Policy",
      status: !input.headersAvailable
        ? "warn"
        : referrerPolicy
          ? "pass"
          : "fail",
      points: input.headersAvailable && referrerPolicy ? 10 : 0,
      maxPoints: 10,
      detail: !input.headersAvailable
        ? "Header live belum dapat diakses."
        : referrerPolicy
          ? `Aktif (${referrerPolicy}).`
          : "Header Referrer-Policy belum disetel.",
      recommendation:
        !referrerPolicy && input.headersAvailable
          ? "Setel Referrer-Policy: strict-origin-when-cross-origin."
          : undefined,
    },
    {
      id: "permissions-policy",
      category: "headers",
      title: "Permissions-Policy",
      status: !input.headersAvailable
        ? "warn"
        : permissionsPolicy
          ? "pass"
          : "warn",
      points: input.headersAvailable && permissionsPolicy ? 5 : 0,
      maxPoints: 5,
      detail: !input.headersAvailable
        ? "Header live belum dapat diakses."
        : permissionsPolicy
          ? "Akses kamera, mikrofon, dan geolokasi dibatasi."
          : "Header Permissions-Policy belum terpasang.",
      recommendation:
        !permissionsPolicy && input.headersAvailable
          ? "Tambahkan Permissions-Policy untuk membatasi API browser berisiko."
          : undefined,
    },
    {
      id: "no-leaked-headers",
      category: "headers",
      title: "Penyembunyian Header Framework",
      status: !input.headersAvailable
        ? "warn"
        : leakedHeaders.length === 0
          ? "pass"
          : "warn",
      points: input.headersAvailable && leakedHeaders.length === 0 ? 10 : 0,
      maxPoints: 10,
      detail: !input.headersAvailable
        ? "Header live belum dapat diakses."
        : leakedHeaders.length === 0
          ? "Tidak ada header X-Powered-By / X-Nextjs-* yang bocor."
          : `Header terdeteksi: ${leakedHeaders.join(", ")}.`,
      recommendation:
        leakedHeaders.length > 0
          ? "Hapus header framework melalui Traefik middleware hide-next-headers dan src/proxy.ts."
          : undefined,
    },
    {
      id: "session-secret",
      category: "config",
      title: "Kekuatan SESSION_SECRET",
      status: input.hasStrongSessionSecret ? "pass" : "fail",
      points: input.hasStrongSessionSecret ? 5 : 0,
      maxPoints: 5,
      detail: input.hasStrongSessionSecret
        ? "SESSION_SECRET terkonfigurasi kuat (≥ 32 karakter)."
        : "SESSION_SECRET kurang dari 32 karakter atau belum diisi.",
      recommendation: !input.hasStrongSessionSecret
        ? "Gunakan secret acak minimal 32 karakter di environment produksi."
        : undefined,
    },
    {
      id: "jwt-secret",
      category: "config",
      title: "Kekuatan JWT_SECRET",
      status: input.hasStrongJwtSecret ? "pass" : "fail",
      points: input.hasStrongJwtSecret ? 5 : 0,
      maxPoints: 5,
      detail: input.hasStrongJwtSecret
        ? "JWT_SECRET terkonfigurasi kuat (≥ 32 karakter)."
        : "JWT_SECRET kurang dari 32 karakter atau belum diisi.",
      recommendation: !input.hasStrongJwtSecret
        ? "Gunakan secret acak minimal 32 karakter di environment produksi."
        : undefined,
    },
    {
      id: "cookie-secure",
      category: "config",
      title: "Flag Secure Cookie SSO",
      status: input.ssoCookieSecure ? "pass" : "warn",
      points: input.ssoCookieSecure ? 5 : 0,
      maxPoints: 5,
      detail: input.ssoCookieSecure
        ? "Cookie SSO hanya dikirim melalui koneksi HTTPS terenkripsi."
        : "SSO_COOKIE_SECURE belum aktif (wajar pada lokal HTTP).",
      recommendation: !input.ssoCookieSecure
        ? "Aktifkan SSO_COOKIE_SECURE=true pada environment produksi."
        : undefined,
    },
    {
      id: "production-mode",
      category: "config",
      title: "Proteksi Endpoint dev-login",
      status: input.isProduction ? "pass" : "warn",
      points: input.isProduction ? 5 : 0,
      maxPoints: 5,
      detail: input.isProduction
        ? "NODE_ENV=production — endpoint /api/auth/dev-login otomatis ditolak (403)."
        : "Berjalan di mode non-produksi (development).",
      recommendation: !input.isProduction
        ? "Pastikan NODE_ENV=production aktif pada server produksi."
        : undefined,
    },
  ];

  const score = checks.reduce((sum, item) => sum + item.points, 0);
  const maxScore = checks.reduce((sum, item) => sum + item.maxPoints, 0);

  return {
    score,
    maxScore,
    grade: computeGrade(score),
    passedCount: checks.filter((c) => c.status === "pass").length,
    warnedCount: checks.filter((c) => c.status === "warn").length,
    failedCount: checks.filter((c) => c.status === "fail").length,
    checks,
  };
}
