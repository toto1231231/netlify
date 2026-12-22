import { num } from './numbers';
import { shift } from './dates';
import type { Entry, Food, Meal, Product, Unit } from './types';

export const MEALS: [Meal, string][] = [['o', 'Ontbijt'], ['l', 'Lunch'], ['d', 'Diner'], ['t', 'Tussendoor']];
export const mealName = (m: Meal): string => MEALS.find(x => x[0] === m)![1];

export const uid = (): string => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

export const onDay = (all: Entry[], date: string, meal?: Meal): Entry[] =>
  all.filter(e => e.date === date && (!meal || e.meal === meal)).sort((a, b) => a.t - b.t);

export const productFood = ({ id, last: _, ...p }: Product): Food => ({ ...p, pid: id });

/** Terug van een invoer naar iets wat je kunt bewerken. De waarden komen uit de invoer zelf, niet uit het product. */
export function entryFood(e: Entry, products: Product[], base: Food[]): Food {
  const from = products.find(p => p.id === e.pid) ?? base.find(b => e.src === 'base' && b.name === e.name);
  return {
    name: e.name, brand: e.brand, unit: e.unit, kcal: e.kcal, p: e.p, c: e.c, f: e.f, pid: e.pid, src: e.src,
    portion: from?.portion ?? 0, pn: from?.pn ?? '', code: from?.code ?? '', url: from?.url ?? '',
  };
}

/** Laatst gegeten, elk product één keer. Bestaat het product nog, dan gelden de waarden van nu. */
export function recent(entries: Entry[], products: Product[], base: Food[], max = 12): Food[] {
  const seen = new Set<string>(), out: Food[] = [];
  for (const e of [...entries].sort((a, b) => b.t - a.t)) {
    const key = e.pid || `${e.name}\n${e.brand}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const p = products.find(x => x.id === e.pid);
    out.push({ ...(p ? productFood(p) : entryFood(e, products, base)), lastAmount: e.amount });
    if (out.length === max) break;
  }
  return out;
}

const plain = (s: string): string => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
/** Alle zoekwoorden moeten voorkomen in naam of merk; accenten en hoofdletters maken niet uit. */
export function search<T extends { name: string; brand: string }>(list: T[], query: string, max = 20): T[] {
  const words = plain(query).split(/\s+/).filter(Boolean);
  return list.filter(f => { const n = plain(`${f.name} ${f.brand}`); return words.every(w => n.includes(w)); }).slice(0, max);
}

export interface FormText { name: string; brand: string; unit: Unit; kcal: string; p: string; c: string; f: string; portion: string }

/** Controleert het invoerformulier. Lege voedingswaarden worden nooit ingevuld of geraden. */
export function readFood(t: FormText, from?: Food): Food | string {
  const v = { kcal: num(t.kcal), p: num(t.p), c: num(t.c), f: num(t.f) };
  if (!t.name.trim()) return 'Geef het product een naam.';
  if (Object.values(v).some(Number.isNaN)) return 'Vul calorieën, eiwit, koolhydraten en vet in. Nul mag ook.';
  if (v.kcal > 950 || v.p + v.c + v.f > 105) return 'Dit kan niet per 100 gram. Kijk of je niet de waarden per portie hebt gebruikt.';
  const portion = t.portion.trim() ? num(t.portion) : 0;
  if (Number.isNaN(portion)) return 'De portie is geen getal. Laat het vak leeg als je het niet weet.';
  return {
    ...v, portion, name: t.name.trim(), brand: t.brand.trim(), unit: t.unit,
    pn: from?.pn ?? '', pid: from?.pid ?? '', code: from?.code ?? '', url: from?.url ?? '',
    src: from?.src === 'base' ? '' : from?.src ?? '',
    ...(from?.lastAmount ? { lastAmount: from.lastAmount } : {}),
  };
}

export interface SaveInput { food: Food; amount: number; meal: Meal; day: string; edited: boolean; old?: Entry; products: Product[]; now: number }

/** Bepaalt wat er bewaard wordt. Een invoer houdt een eigen kopie, dus een product aanpassen verandert oude dagen niet. */
export function plan({ food: f, amount, meal, day, edited, old, products, now }: SaveInput): { entry: Entry; product?: Product } {
  const known = products.find(p => p.id === f.pid);
  let product: Product | undefined;
  if (edited || (!old && f.src !== 'base')) {
    product = {
      id: f.pid || (f.code ? 'c' + f.code : 'p' + uid()), name: f.name, brand: f.brand, code: f.code, unit: f.unit,
      kcal: f.kcal, p: f.p, c: f.c, f: f.f, portion: f.portion, pn: f.pn, src: f.src, url: f.url,
      last: old ? known?.last ?? now : now,
    };
  }
  return {
    product,
    entry: {
      id: old?.id ?? uid(), date: old?.date ?? day, meal, name: f.name, brand: f.brand, unit: f.unit, amount,
      kcal: f.kcal, p: f.p, c: f.c, f: f.f, pid: product?.id ?? f.pid, src: f.src, t: old?.t ?? now,
    },
  };
}

export const copyMeal = (all: Entry[], day: string, meal: Meal, now: number): Entry[] =>
  onDay(all, shift(day, -1), meal).map((e, i) => ({ ...e, id: uid(), date: day, t: now + i }));
