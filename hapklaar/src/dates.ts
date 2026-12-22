import type { Meal } from './types';

/** Lokale datum als JJJJ-MM-DD. Bewust geen toISOString: dat is UTC en schuift 's nachts een dag op. */
export const iso = (d: Date): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const parse = (s: string): Date => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y!, m! - 1, d!);
};
export const today = (): string => iso(new Date());
export const shift = (s: string, days: number): string => {
  const d = parse(s);
  d.setDate(d.getDate() + days);
  return iso(d);
};
/** Maandag van de week waar deze dag in valt. */
export const monday = (s: string): string => shift(s, -((parse(s).getDay() + 6) % 7));

/** Afronden vangt dagen van 23 en 25 uur op (zomer- en wintertijd). */
const daysBetween = (a: string, b: string): number => Math.round((parse(a).getTime() - parse(b).getTime()) / 864e5);

export function dayName(s: string, now = today()): string {
  const n = daysBetween(s, now);
  if (n === 0) return 'Vandaag';
  if (n === -1) return 'Gisteren';
  if (n === 1) return 'Morgen';
  return parse(s).toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long' });
}
export function mealAt(hour: number): Meal {
  return hour < 4 ? 't' : hour < 11 ? 'o' : hour < 15 ? 'l' : hour < 17 ? 't' : hour < 21 ? 'd' : 't';
}
