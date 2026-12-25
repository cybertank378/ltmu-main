export const CENTRAL_MASJID_ID = "ltmnu-pusat";
export const LEGACY_CASHBOOK_REF_PREFIX = "legacy-cashbook:";

export function buildLegacyCashbookRef(transactionId: string): string {
  return `${LEGACY_CASHBOOK_REF_PREFIX}${transactionId}`;
}
