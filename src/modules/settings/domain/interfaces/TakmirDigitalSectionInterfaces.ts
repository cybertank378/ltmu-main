export interface TakmirDigitalSectionRecord {
  readonly id: string;
  readonly title: string;
  readonly tagline: string;
  readonly description: string;
  readonly badgeTitle: string;
  readonly badgeSubtitle: string;
  readonly ctaLabel: string;
  readonly ctaHref: string;
  readonly imageUrl: string | null;
  readonly imageAlt: string | null;
  readonly isPublished: boolean;
  readonly updatedById: string | null;
  readonly updatedAt: Date;
}

export interface UpdateTakmirDigitalSectionData {
  readonly title: string;
  readonly tagline: string;
  readonly description: string;
  readonly badgeTitle: string;
  readonly badgeSubtitle: string;
  readonly ctaLabel: string;
  readonly ctaHref: string;
  readonly imageUrl?: string | null;
  readonly imageAlt?: string | null;
  readonly isPublished: boolean;
  readonly updatedById?: string | null;
}

export interface TakmirDigitalSectionRepository {
  getDefault(): Promise<TakmirDigitalSectionRecord | null>;
  upsertDefault(
    data: UpdateTakmirDigitalSectionData,
  ): Promise<TakmirDigitalSectionRecord>;
}
