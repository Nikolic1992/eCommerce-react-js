/**
 * The Route API prices and charges in Egyptian pounds. The shop displays
 * Australian dollars at this fixed rate (market rate on 25 December 2026), so
 * they are approximate. Update it here; the notes in the UI follow.
 */
export const EGP_PER_AUD = 35.1;

/** Converts an API price to dollars, rounded to the cent. */
export const toAud = (egp: number) =>
  Math.round((egp / EGP_PER_AUD) * 100) / 100;
