export interface HeroSlideRecord {
  readonly id: string;
  readonly title: string;
  readonly subtitle: string;
  readonly imageUrl: string;
  readonly imageAlt: string;
  readonly ctaLabel: string | null;
  readonly ctaHref: string | null;
  readonly sortOrder: number;
  readonly isActive: boolean;
  readonly updatedAt: Date;
}

export interface UpsertHeroSlideData {
  readonly id?: string;
  readonly title: string;
  readonly subtitle: string;
  readonly imageUrl: string;
  readonly imageAlt: string;
  readonly ctaLabel?: string | null;
  readonly ctaHref?: string | null;
  readonly sortOrder: number;
  readonly isActive: boolean;
}

export interface HeroSlideRepository {
  listAll(): Promise<readonly HeroSlideRecord[]>;
  findById(id: string): Promise<HeroSlideRecord | null>;
  upsert(data: UpsertHeroSlideData): Promise<HeroSlideRecord>;
  deleteById(id: string): Promise<void>;
}
