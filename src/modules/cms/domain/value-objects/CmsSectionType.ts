export const CMS_SECTION_TYPES = [
  "HERO",
  "ABOUT",
  "SERVICES",
  "PORTFOLIO",
  "TESTIMONIALS",
  "FAQ",
  "LATEST_NEWS",
  "CONTACT_LEAD",
] as const;

export type CmsSectionTypeValue = (typeof CMS_SECTION_TYPES)[number];

export type CmsPublishStatusValue = "DRAFT" | "PUBLISHED" | "SCHEDULED";

export function isValidCmsSectionType(
  value: unknown,
): value is CmsSectionTypeValue {
  return (
    typeof value === "string" &&
    (CMS_SECTION_TYPES as readonly string[]).includes(value)
  );
}
