export const CMS_LOCALES = ["id", "en"] as const;

export type CmsLocaleCode = (typeof CMS_LOCALES)[number];

export const DEFAULT_CMS_LOCALE: CmsLocaleCode = "id";

export function isValidCmsLocale(value: unknown): value is CmsLocaleCode {
  return (
    typeof value === "string" &&
    (CMS_LOCALES as readonly string[]).includes(value)
  );
}

export function normalizeCmsLocale(value: unknown): CmsLocaleCode {
  if (typeof value === "string") {
    const lowered = value.trim().toLowerCase();
    if (isValidCmsLocale(lowered)) {
      return lowered;
    }
  }
  return DEFAULT_CMS_LOCALE;
}
