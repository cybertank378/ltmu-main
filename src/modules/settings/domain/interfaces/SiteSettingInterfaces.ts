export interface SiteSettingRecord {
  readonly id: string;
  readonly siteName: string;
  readonly logoUrl: string | null;
  readonly faviconUrl: string | null;
  readonly whatsappNumber: string;
  readonly whatsappGreeting: string | null;
  readonly email: string;
  readonly address: string;
  readonly socialLinksJson: Record<string, string>;
  readonly ga4MeasurementId: string | null;
  readonly gtmContainerId: string | null;
  readonly seoDefaultTitle: string | null;
  readonly seoDefaultDesc: string | null;
  readonly updatedAt: Date;
}

export interface UpdateSiteSettingData {
  readonly siteName: string;
  readonly logoUrl?: string | null;
  readonly faviconUrl?: string | null;
  readonly whatsappNumber: string;
  readonly whatsappGreeting?: string | null;
  readonly email: string;
  readonly address: string;
  readonly socialLinksJson: Record<string, string>;
  readonly ga4MeasurementId?: string | null;
  readonly gtmContainerId?: string | null;
  readonly seoDefaultTitle?: string | null;
  readonly seoDefaultDesc?: string | null;
  readonly updatedById?: string | null;
}

export interface SiteSettingRepository {
  getDefault(): Promise<SiteSettingRecord | null>;
  upsertDefault(data: UpdateSiteSettingData): Promise<SiteSettingRecord>;
}
