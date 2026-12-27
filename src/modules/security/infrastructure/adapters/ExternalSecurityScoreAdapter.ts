import type {
  ExternalScoreCardDTO,
  ExternalScoreProviderPort,
} from "@/modules/security/domain/interfaces/SecurityScoreInterfaces";
import type { SecurityGrade } from "@/modules/security/domain/services/SecurityScoreEvaluator";

const VALID_GRADES = new Set<SecurityGrade>(["A+", "A", "B", "C", "D", "F"]);

function toGrade(raw: unknown): SecurityGrade | null {
  if (typeof raw !== "string") {
    return null;
  }
  const upper = raw.trim().toUpperCase().replace(/-$/, "") as SecurityGrade;
  return VALID_GRADES.has(upper) ? upper : null;
}

function asObject(value: unknown): Record<string, unknown> | null {
  if (typeof value === "object" && value !== null && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return null;
}

function toPercent(value: unknown): number | null {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return null;
  }
  return Math.round(value * 100);
}

async function fetchJsonWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs = 8_000,
): Promise<unknown | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      ...init,
      cache: "no-store",
      signal: controller.signal,
    });
    if (!res.ok) {
      return null;
    }
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchMozillaObservatory(
  hostname: string,
): Promise<ExternalScoreCardDTO> {
  const data = await fetchJsonWithTimeout(
    `https://observatory-api.mdn.mozilla.net/api/v2/scan?host=${encodeURIComponent(hostname)}`,
    { method: "POST" },
    8_000,
  );
  const obj = asObject(data);
  const grade = toGrade(obj?.grade);
  const rawScore = typeof obj?.score === "number" ? obj.score : null;
  const passed =
    typeof obj?.tests_passed === "number" ? obj.tests_passed : null;
  const total =
    typeof obj?.tests_quantity === "number" ? obj.tests_quantity : null;

  if (!obj || rawScore === null) {
    return {
      id: "mozilla-observatory",
      name: "Mozilla Observatory",
      category: "HTTP Headers & Keamanan Web",
      status: "unavailable",
      scoreLabel: "—",
      numericScore: null,
      maxScore: 100,
      grade: null,
      summary: "Layanan belum merespons atau sedang dibatasi sementara.",
    };
  }

  return {
    id: "mozilla-observatory",
    name: "Mozilla Observatory",
    category: "HTTP Headers & Keamanan Web",
    status: "ok",
    scoreLabel: `${rawScore}/100`,
    numericScore: Math.max(0, Math.min(100, rawScore)),
    maxScore: 100,
    grade,
    summary:
      passed !== null && total !== null
        ? `${passed} dari ${total} pengujian keamanan lulus.`
        : "Hasil pemindaian langsung MDN HTTP Observatory.",
  };
}

async function fetchGooglePageSpeed(
  targetUrl: string,
): Promise<ExternalScoreCardDTO> {
  const apiKey = process.env.GOOGLE_PAGESPEED_API_KEY?.trim();
  const params = new URLSearchParams({
    url: targetUrl,
    strategy: "desktop",
  });
  for (const cat of ["performance", "accessibility", "best-practices", "seo"]) {
    params.append("category", cat);
  }
  if (apiKey) {
    params.set("key", apiKey);
  }

  const data = await fetchJsonWithTimeout(
    `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?${params.toString()}`,
    { method: "GET" },
    10_000,
  );
  const root = asObject(data);
  const lighthouse = asObject(root?.lighthouseResult);
  const categories = asObject(lighthouse?.categories);

  const performance = toPercent(asObject(categories?.performance)?.score);
  const accessibility = toPercent(asObject(categories?.accessibility)?.score);
  const bestPractices = toPercent(
    asObject(categories?.["best-practices"])?.score,
  );
  const seo = toPercent(asObject(categories?.seo)?.score);

  const availableScores = [
    performance,
    accessibility,
    bestPractices,
    seo,
  ].filter((n): n is number => n !== null);

  if (availableScores.length === 0) {
    return {
      id: "google-pagespeed",
      name: "Google PageSpeed",
      category: "Lighthouse Desktop Audit",
      status: "unavailable",
      scoreLabel: "—",
      numericScore: null,
      maxScore: 100,
      grade: null,
      summary:
        "Kuota harian API PageSpeed sedang penuh atau request melebihi batas waktu.",
    };
  }

  const avg = Math.round(
    availableScores.reduce((sum, n) => sum + n, 0) / availableScores.length,
  );
  const metrics: { readonly label: string; readonly value: string }[] = [];
  if (performance !== null) {
    metrics.push({ label: "Performance", value: `${performance}` });
  }
  if (accessibility !== null) {
    metrics.push({ label: "Accessibility", value: `${accessibility}` });
  }
  if (bestPractices !== null) {
    metrics.push({ label: "Best Practices", value: `${bestPractices}` });
  }
  if (seo !== null) {
    metrics.push({ label: "SEO", value: `${seo}` });
  }

  return {
    id: "google-pagespeed",
    name: "Google PageSpeed",
    category: "Lighthouse Desktop Audit",
    status: "ok",
    scoreLabel: `${avg}/100`,
    numericScore: avg,
    maxScore: 100,
    grade:
      avg >= 90
        ? "A+"
        : avg >= 80
          ? "A"
          : avg >= 70
            ? "B"
            : avg >= 50
              ? "C"
              : "D",
    summary: "Rata-rata 4 metrik utama Lighthouse pada versi desktop.",
    metrics,
  };
}

export class ExternalSecurityScoreAdapter implements ExternalScoreProviderPort {
  public async fetchExternalScores(
    targetUrl: string,
  ): Promise<readonly ExternalScoreCardDTO[]> {
    const hostname = targetUrl
      .replace(/^https?:\/\//i, "")
      .replace(/\/.*$/, "")
      .trim();

    if (!hostname) {
      return [];
    }

    const [observatory, pagespeed] = await Promise.all([
      fetchMozillaObservatory(hostname),
      fetchGooglePageSpeed(targetUrl),
    ]);

    return [observatory, pagespeed];
  }
}
