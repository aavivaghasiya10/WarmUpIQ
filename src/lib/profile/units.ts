/**
 * The profile stores metric — the rules engine scales session durations off
 * metric averages (see `computeDurationScale`) and the `profiles` columns are
 * `height_cm` / `weight_kg`. Onboarding asks in pounds and feet/inches, so the
 * conversion lives here, at that one boundary.
 *
 * Stored values are rounded to one decimal to match `numeric(5, 1)`.
 */

const CM_PER_INCH = 2.54;
const INCHES_PER_FOOT = 12;
const POUNDS_PER_KG = 2.20462262185;

const roundToTenth = (value: number) => Math.round(value * 10) / 10;

export function feetInchesToCm(feet: number, inches: number): number {
  return roundToTenth((feet * INCHES_PER_FOOT + inches) * CM_PER_INCH);
}

export function cmToFeetInches(cm: number): { feet: number; inches: number } {
  const totalInches = Math.round(cm / CM_PER_INCH);
  return {
    feet: Math.floor(totalInches / INCHES_PER_FOOT),
    inches: totalInches % INCHES_PER_FOOT,
  };
}

export function poundsToKg(pounds: number): number {
  return roundToTenth(pounds / POUNDS_PER_KG);
}

export function kgToPounds(kg: number): number {
  return Math.round(kg * POUNDS_PER_KG);
}
