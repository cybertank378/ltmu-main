export interface DefaultOrganizationTimelineSeed {
  readonly yearLabel: string;
  readonly title: string;
  readonly description: string;
  readonly sortOrder: number;
  readonly isActive: boolean;
}

export const DEFAULT_ORGANIZATION_TIMELINE: readonly DefaultOrganizationTimelineSeed[] =
  [
    {
      yearLabel: "1926",
      title: "Masjid Sebagai Pusat Pergerakan",
      description:
        "Sejak awal berdirinya, Nahdlatul Ulama menjadikan masjid sebagai pusat dakwah, pengajian, pendidikan, dan konsolidasi umat.",
      sortOrder: 0,
      isActive: true,
    },
    {
      yearLabel: "1971",
      title: "Pembentukan HTMI",
      description:
        "Didirikan di Surabaya dengan nama Hai'ah Ta'miril Masjid Indonesia (HTMI) sebagai lembaga yang menangani pengembangan dan pemberdayaan masjid.",
      sortOrder: 1,
      isActive: true,
    },
    {
      yearLabel: "2004",
      title: "Perubahan Menjadi LTMI",
      description:
        "Melalui Muktamar NU ke-31 di Donohudan, Boyolali, nama HTMI berubah menjadi Lembaga Takmir Masjid Indonesia (LTMI).",
      sortOrder: 2,
      isActive: true,
    },
    {
      yearLabel: "2010",
      title: "Perubahan Menjadi LTMNU",
      description:
        "Melalui Muktamar NU ke-32 di Makassar, nama lembaga ditetapkan menjadi Lembaga Takmir Masjid Nahdlatul Ulama (LTMNU).",
      sortOrder: 3,
      isActive: true,
    },
    {
      yearLabel: "Kini",
      title: "Perkembangan Saat Ini",
      description:
        "LTMNU terus mengembangkan peran strategis dalam pembinaan takmir, pemetaan masjid, penguatan tata kelola, digitalisasi, dan pemberdayaan masjid sebagai pusat peradaban umat.",
      sortOrder: 4,
      isActive: true,
    },
  ];
