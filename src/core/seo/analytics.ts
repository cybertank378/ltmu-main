const GA4_ID_REGEX = /^G-[A-Z0-9]{4,20}$/;
const GTM_ID_REGEX = /^GTM-[A-Z0-9]{4,20}$/;

export interface AnalyticsSettingInput {
  readonly ga4MeasurementId?: string | null;
  readonly gtmContainerId?: string | null;
}

export interface ResolvedAnalyticsConfig {
  readonly ga4MeasurementId: string | null;
  readonly gtmContainerId: string | null;
  readonly shouldLoad: boolean;
}

export function normalizeGaMeasurementId(raw?: string | null): string | null {
  if (!raw) {
    return null;
  }
  const normalized = raw.trim().toUpperCase();
  return GA4_ID_REGEX.test(normalized) ? normalized : null;
}

export function normalizeGtmContainerId(raw?: string | null): string | null {
  if (!raw) {
    return null;
  }
  const normalized = raw.trim().toUpperCase();
  return GTM_ID_REGEX.test(normalized) ? normalized : null;
}

export function resolveAnalyticsConfig(
  setting?: AnalyticsSettingInput | null,
): ResolvedAnalyticsConfig {
  const ga4MeasurementId =
    normalizeGaMeasurementId(setting?.ga4MeasurementId) ??
    normalizeGaMeasurementId(process.env.NEXT_PUBLIC_GA_ID);
  const gtmContainerId =
    normalizeGtmContainerId(setting?.gtmContainerId) ??
    normalizeGtmContainerId(process.env.NEXT_PUBLIC_GTM_ID);

  return {
    ga4MeasurementId,
    gtmContainerId,
    shouldLoad: process.env.NODE_ENV === "production",
  };
}

export type GaEventParams = Readonly<
  Record<string, string | number | boolean | undefined>
>;

declare global {
  interface Window {
    gtag?: (
      command: "event" | "config" | "js",
      target: string | Date,
      params?: GaEventParams,
    ) => void;
  }
}

export function sendGaEvent(eventName: string, params?: GaEventParams): void {
  if (typeof window === "undefined" || typeof window.gtag !== "function") {
    return;
  }
  const trimmedName = eventName.trim();
  if (trimmedName.length === 0) {
    return;
  }
  window.gtag("event", trimmedName, params);
}
