export interface OrganizationProfileRecord {
  readonly id: string;
  readonly name: string;
  readonly tagline: string | null;
  readonly vision: string;
  readonly missionJson: readonly string[];
  readonly strategicGoalsJson: readonly string[];
  readonly skNumber: string;
  readonly skIssuedAt: Date | null;
  readonly secretariatAddress: string;
  readonly mapsExternalUrl: string | null;
  readonly email: string;
  readonly phone: string;
  readonly whatsappNumber: string;
  readonly updatedAt: Date;
}

export interface UpdateOrganizationProfileData {
  readonly name: string;
  readonly tagline?: string | null;
  readonly vision: string;
  readonly missionJson: readonly string[];
  readonly strategicGoalsJson?: readonly string[];
  readonly skNumber: string;
  readonly secretariatAddress: string;
  readonly mapsExternalUrl?: string | null;
  readonly email: string;
  readonly phone: string;
  readonly whatsappNumber: string;
}

export interface OrganizationProfileRepository {
  getDefault(): Promise<OrganizationProfileRecord | null>;
  upsertDefault(
    data: UpdateOrganizationProfileData,
  ): Promise<OrganizationProfileRecord>;
}
