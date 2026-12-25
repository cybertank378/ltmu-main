export type ContentLocale = "id" | "en";
export type ContentStatus = "DRAFT" | "PUBLISHED" | "SCHEDULED";

export interface ContentFilter {
  readonly search?: string;
  readonly locale?: ContentLocale;
  readonly status?: ContentStatus;
  readonly includeDeleted?: boolean;
  readonly page?: number;
  readonly limit?: number;
}
