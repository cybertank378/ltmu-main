export interface ZakatFitrahResult {
  readonly membersCount: number;
  readonly riceKgTotal: number;
  readonly moneyEquivalentIdr: number;
}

export interface ZakatMalResult {
  readonly netWealthIdr: number;
  readonly nisabIdr: number;
  readonly isObligated: boolean;
  readonly zakatDueIdr: number;
}

export const ZAKAT_FITRAH_RICE_KG_PER_PERSON = 2.5;
export const ZAKAT_MAL_NISAB_GOLD_GRAMS = 85;
export const ZAKAT_MAL_RATE = 0.025;

export function calculateZakatFitrah(
  membersCount: number,
  ricePricePerKgIdr: number,
): ZakatFitrahResult {
  const safeMembers = Math.max(1, Math.floor(membersCount));
  const safePrice = Math.max(0, ricePricePerKgIdr);
  const riceKgTotal = Number(
    (safeMembers * ZAKAT_FITRAH_RICE_KG_PER_PERSON).toFixed(2),
  );
  const moneyEquivalentIdr = Math.round(riceKgTotal * safePrice);

  return {
    membersCount: safeMembers,
    riceKgTotal,
    moneyEquivalentIdr,
  };
}

export function calculateZakatMal(
  totalAssetsIdr: number,
  shortTermDebtIdr: number,
  goldPricePerGramIdr: number,
): ZakatMalResult {
  const netWealthIdr = Math.max(
    0,
    totalAssetsIdr - Math.max(0, shortTermDebtIdr),
  );
  const nisabIdr = Math.round(
    ZAKAT_MAL_NISAB_GOLD_GRAMS * Math.max(0, goldPricePerGramIdr),
  );
  const isObligated = nisabIdr > 0 && netWealthIdr >= nisabIdr;
  const zakatDueIdr = isObligated
    ? Math.round(netWealthIdr * ZAKAT_MAL_RATE)
    : 0;

  return {
    netWealthIdr,
    nisabIdr,
    isObligated,
    zakatDueIdr,
  };
}
