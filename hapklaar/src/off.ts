import { firstPortion, kindOf } from './units';
import type { Food } from './types';

/** Product uit Open Food Facts. Waarden die er niet staan, zijn NaN en blijven leeg in het formulier. */
export type Found = Food;
interface Raw {
  code?: string; product_name?: string; product_name_nl?: string; brands?: string; quantity?: string;
  product_quantity?: number | string; product_quantity_unit?: string; serving_size?: string; serving_quantity?: number | string; serving_quantity_unit?: string;
  categories_tags?: string[]; nutriments?: Record<string, unknown>;
}
const FIELDS = 'code,product_name,product_name_nl,brands,quantity,product_quantity,product_quantity_unit,serving_size,serving_quantity,serving_quantity_unit,categories_tags,nutriments';
const HOST = 'https://world.openfoodfacts.org';

const value = (v: unknown): number => {
  const n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() ? Number(v) : NaN;
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : NaN;
};
export function parseProduct(p: Raw, code: string): Found {
  const n = p.nutriments ?? {}, tags = p.categories_tags ?? [];
  // Geen kcal maar wel kJ is omrekenen, niet raden.
  const kcal = value(n['energy-kcal_100g']), kj = value(n['energy-kj_100g'] ?? n['energy_100g']);
  const unit = p.product_quantity_unit === 'ml' || p.serving_quantity_unit === 'ml' || (!p.product_quantity_unit && /\d\s*(ml|cl|dl|l|liter)\b/i.test(p.quantity ?? '')) ? 'ml' : 'g';
  const name = (p.product_name_nl || p.product_name || '').trim().slice(0, 120);
  const kind = kindOf(name, tags, unit), serv = value(p.serving_quantity) || 0, pack = value(p.product_quantity) || 0;
  // "100 g" is de tabel op het pakje, geen portie.
  const serving = serv === 100 && !/\d\s*(slice|snee|piece|stuk)/i.test(p.serving_size ?? '') ? 0 : serv;
  return {
    name, brand: (p.brands ?? '').split(',')[0]!.trim().slice(0, 80), unit,
    kcal: Number.isNaN(kcal) && !Number.isNaN(kj) ? Math.round(kj / 4.184) : Math.round(kcal * 10) / 10,
    p: value(n['proteins_100g']), c: value(n['carbohydrates_100g']), f: value(n['fat_100g']),
    ...firstPortion(kind, p.serving_size ?? '', serving), kind, serv: serving, pack,
    pid: '', src: 'web', code, url: `${HOST}/product/${code}`,
  };
}

/** Welke waarden ontbreken of kunnen niet kloppen per 100 g. */
export function missing(f: Found): string[] {
  const names = { kcal: 'calorieën', p: 'eiwit', c: 'koolhydraten', f: 'vet' };
  const out = (['kcal', 'p', 'c', 'f'] as const).filter(k => !(f[k] >= 0)).map(k => names[k]);
  return f.name ? out : ['de naam', ...out];
}
export const impossible = (f: Found): boolean => f.kcal > 950 || (f.p || 0) + (f.c || 0) + (f.f || 0) > 105;

export type Lookup = { ok: true; food: Found | null } | { ok: false; why: string };
/** Alleen het nummer van de streepjescode gaat naar Open Food Facts, verder niets. */
export async function lookup(code: string, signal: AbortSignal): Promise<Lookup> {
  if (!navigator.onLine) return { ok: false, why: 'Je hebt geen internet.' };
  try {
    const limit = AbortSignal.timeout(10000);
    const r = await fetch(`${HOST}/api/v2/product/${code}.json?fields=${FIELDS}`, { signal: AbortSignal.any ? AbortSignal.any([signal, limit]) : signal, credentials: 'omit' });
    if (r.status === 404) return { ok: true, food: null };
    if (r.status === 429) return { ok: false, why: 'Je hebt even te veel producten achter elkaar opgezocht. Wacht een minuut.' };
    if (!r.ok) return { ok: false, why: 'Open Food Facts is nu niet bereikbaar.' };
    const j = await r.json() as { status?: number; product?: Raw };
    return { ok: true, food: j.product && j.status !== 0 ? parseProduct(j.product, code) : null };
  } catch { return { ok: false, why: 'Open Food Facts gaf geen antwoord.' }; }
}
