export const KOTA_TANGERANG_DISTRICTS = [
  "Batuceper",
  "Benda",
  "Cibodas",
  "Ciledug",
  "Cipondoh",
  "Jatiuwung",
  "Karangtengah",
  "Karawaci",
  "Larangan",
  "Neglasari",
  "Periuk",
  "Pinang",
  "Tangerang",
] as const;

export type KotaTangerangDistrict = (typeof KOTA_TANGERANG_DISTRICTS)[number];
