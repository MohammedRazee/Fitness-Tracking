/**
 * constants/units.ts
 *
 * Unit conversion helpers.
 * All weights are stored in kg in the DB.
 * These functions handle display conversion only.
 */

export type WeightUnit = 'kg' | 'lbs';

const KG_TO_LBS = 2.20462;
const LBS_TO_KG = 1 / KG_TO_LBS;

/** Convert kg → lbs, rounded to 1 decimal place. */
export function kgToLbs(kg: number): number {
  return Math.round(kg * KG_TO_LBS * 10) / 10;
}

/** Convert lbs → kg, rounded to 2 decimal places. */
export function lbsToKg(lbs: number): number {
  return Math.round(lbs * LBS_TO_KG * 100) / 100;
}

/**
 * Format a weight value for display.
 * @param kg         The weight in kilograms (DB value).
 * @param unit       The display unit preference.
 * @param decimals   Number of decimal places (default 1).
 */
export function formatWeight(
  kg: number,
  unit: WeightUnit,
  decimals = 1
): string {
  if (unit === 'lbs') {
    return `${kgToLbs(kg).toFixed(decimals)} lbs`;
  }
  return `${kg.toFixed(decimals)} kg`;
}

/**
 * Convert a user-entered display value back to kg for storage.
 * @param value  The number the user typed.
 * @param unit   The unit they were typing in.
 */
export function toStorageKg(value: number, unit: WeightUnit): number {
  return unit === 'lbs' ? lbsToKg(value) : value;
}

/** Height conversion helpers (stored in cm). */
export function cmToFtIn(cm: number): { feet: number; inches: number } {
  const totalInches = cm / 2.54;
  const feet = Math.floor(totalInches / 12);
  const inches = Math.round(totalInches % 12);
  return { feet, inches };
}

export function ftInToCm(feet: number, inches: number): number {
  return Math.round((feet * 12 + inches) * 2.54 * 10) / 10;
}

export function formatHeight(cm: number, imperial: boolean): string {
  if (imperial) {
    const { feet, inches } = cmToFtIn(cm);
    return `${feet}'${inches}"`;
  }
  return `${cm} cm`;
}
