export const nf = (n: number, digits = 0): string =>
  (Number.isFinite(n) ? n : 0).toLocaleString('nl-NL', { maximumFractionDigits: digits }).replace(/^-0$/, '0');

/**
 * Leest een getal zoals je het in Nederland typt. "3,5" en "3.5" zijn 3½, "1.200" is twaalfhonderd.
 * Alles wat geen getal is (ook leeg) wordt NaN, zodat er nooit stilletjes een 0 staat.
 */
export function num(s: unknown): number {
  let t = String(s ?? '').replace(/\s/g, '');
  if (/^[1-9]\d{0,2}(\.\d{3})+(,\d+)?$/.test(t)) t = t.replace(/\./g, '');
  t = t.replace(',', '.');
  return /^(\d+\.?\d*|\.\d+)$/.test(t) ? Number(t) : NaN;
}

/** Getal voor in een invoerveld: komma als decimaalteken, geen punten. */
export const toInput = (n: number): string =>
  Number.isFinite(n) ? String(Math.round(n * 100) / 100).replace('.', ',') : '';
