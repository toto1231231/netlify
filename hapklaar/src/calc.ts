import type { Goals, Macros } from './types';

export const DEFAULT_GOALS: Goals = { kcal: 2400, p: 130, c: 290, f: 80, addBurn: false };

/** Voedingswaarde van een hoeveelheid: waarde per 100 × hoeveelheid / 100. */
export const portionOf = (f: Macros, amount: number): Macros => ({
  kcal: f.kcal * amount / 100, p: f.p * amount / 100, c: f.c * amount / 100, f: f.f * amount / 100,
});
export function total(list: (Macros & { amount: number })[]): Macros {
  const t = { kcal: 0, p: 0, c: 0, f: 0 };
  for (const e of list) {
    const v = portionOf(e, e.amount);
    t.kcal += v.kcal; t.p += v.p; t.c += v.c; t.f += v.f;
  }
  return t;
}
/** Dagbudget. Verbrande kcal tellen alleen mee als de instelling aanstaat. */
export const budget = (g: Goals, burned?: number): number => g.kcal + (g.addBurn ? burned ?? 0 : 0);

/** Wijkt de opgegeven energie sterk af van eiwit×4 + koolhydraten×4 + vet×9? */
export const isOdd = (f: Macros): boolean =>
  Math.abs(f.p * 4 + f.c * 4 + f.f * 9 - f.kcal) > Math.max(45, f.kcal * 0.3);

/** Hoeveel van de `count` streepjes gevuld zijn, verdeeld over eiwit, koolhydraten en vet. */
export function barSplit(t: Macros, goal: number, count: number): { p: number; c: number; f: number } {
  if (!(t.kcal > 0)) return { p: 0, c: 0, f: 0 };
  const n = Math.min(count, Math.max(1, Math.round(t.kcal / goal * count)));
  const p = t.p * 4, c = t.c * 4, f = t.f * 9, sum = p + c + f;
  if (!sum) return { p: 0, c: n, f: 0 };
  const bp = Math.round(n * p / sum), bc = Math.round(n * (p + c) / sum) - bp;
  return { p: bp, c: bc, f: n - bp - bc };
}
