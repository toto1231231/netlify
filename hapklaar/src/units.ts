import { nf } from './numbers';
import type { Food } from './types';

/** Waar het gewicht van één stuk vandaan komt. */
export type Source = 'pakje' | 'schatting' | 'eigen';
export interface Portion { name: string; grams: number; from: Source }

interface Kind {
  id: string; match: RegExp; not?: RegExp; ml?: boolean;
  name: string; typical: number; range: [number, number];
}
/**
 * Soorten producten met hun gewone portie. De eerste die past, telt.
 * `typical` is een schatting; valt de portie op het pakje binnen `range`, dan gaat die voor.
 */
const KINDS: Kind[] = [
  { id: 'chips', match: /chips|crisps/, name: 'bakje', typical: 30, range: [20, 50] },
  { id: 'knackebrod', match: /knackebrod|crispbread/, name: 'stuk', typical: 12, range: [5, 20] },
  { id: 'beschuit', match: /beschuit|rusks/, name: 'beschuit', typical: 10, range: [7, 14] },
  { id: 'cracker', match: /cracker|rijstwafel|maiswafel|rice-cakes|puffed-.*-cakes/, name: 'stuk', typical: 9, range: [3, 20] },
  { id: 'wrap', match: /wrap|tortilla|flatbread/, name: 'wrap', typical: 62, range: [20, 100] },
  { id: 'croissant', match: /croissant/, name: 'croissant', typical: 45, range: [25, 90] },
  { id: 'bol', match: /broodje|bollen\b|\bbol\b|krentenbol|pistolet|buns|bread-rolls|stokbrood|baguette/, not: /beleg|spread/, name: 'broodje', typical: 55, range: [30, 130] },
  { id: 'rogge', match: /roggebrood|rye-bread/, name: 'snee', typical: 50, range: [20, 75] },
  { id: 'brood', match: /brood|breads|sliced-bread|toast/, not: /beleg|spread|broodmix|bread-mix|kruim|crumb|meel|flour/, name: 'snee', typical: 35, range: [20, 60] },
  { id: 'cottage', match: /cottage|huttenkase/, name: 'schaaltje', typical: 100, range: [50, 200] },
  { id: 'yoghurt', match: /kwark|quark|skyr|yoghurt|yogurt|vla\b/, not: /drink|reep|bar\b/, name: 'schaaltje', typical: 200, range: [100, 250] },
  { id: 'mozzarella', match: /mozzarella/, not: /pizza|geraspt|grated/, name: 'bol', typical: 125, range: [100, 150] },
  { id: 'beleg', match: /pindakaas|peanut-butter|smeerkaas|roomkaas|cream-cheese|cheese-spread|hagelslag|chocopasta|hazelnut-spread|\bjam|jams|appelstroop|sandwichspread/, name: 'voor 1 snee', typical: 15, range: [8, 35] },
  { id: 'kaas', match: /kaas|cheeses/, not: /geraspt|grated|saus|sauce|pizza|cake|taart|kaasbroodje/, name: 'plak', typical: 20, range: [10, 40] },
  { id: 'vleeswaren', match: /\bham\b|\bhams\b|salami|cervelaat|rookvlees|cold-cuts|vleeswaren/, not: /pizza|broodje/, name: 'plak', typical: 15, range: [5, 30] },
  { id: 'ei', match: /\beieren\b|chicken-eggs|en:eggs/, name: 'ei', typical: 55, range: [40, 70] },
  { id: 'koek', match: /stroopwafel|koek|biscuits|cookies/, not: /pannenkoek|deeg|dough/, name: 'koekje', typical: 12, range: [4, 45] },
  { id: 'reep', match: /\breep\b|repen\b|cereal-bars|protein-bars|candy-bars/, name: 'reep', typical: 35, range: [18, 70] },
  { id: 'chocolade', match: /chocolade|chocolate-bars|dark-chocolates|milk-chocolates/, not: /melk\b|drink|vla|ijs|pasta/, name: 'rijtje', typical: 25, range: [10, 35] },
  { id: 'noten', match: /noten\b|\bnuts\b|amandelen|cashew|pinda/, name: 'handje', typical: 25, range: [15, 40] },
  { id: 'olie', match: /olijfolie|zonnebloemolie|\boils\b|olive-oils/, name: 'eetlepel', typical: 10, range: [8, 15] },
  { id: 'saus', match: /mayonaise|ketchup|mosterd|mayonnaise|mustards/, name: 'eetlepel', typical: 15, range: [10, 25] },
  { id: 'ontbijt', match: /muesli|granola|havermout|cruesli|breakfast-cereals|cornflakes/, name: 'portie', typical: 45, range: [25, 65] },
  { id: 'pasta', match: /spaghetti|penne|macaroni|\brijst\b|dry-pastas|rices\b/, not: /gekookt|salade|maaltijd|meals|saus/, name: 'portie', typical: 75, range: [50, 125] },
  { id: 'drank', match: /beverages|milks|melk\b|drink|sap\b|juices|cola|water\b|waters|bier|beers|limonade/, ml: true, name: 'glas', typical: 200, range: [150, 300] },
];
const plain = (s: string): string => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export function kindOf(name: string, tags: string[], unit: 'g' | 'ml'): string {
  const text = plain(`${name} ${tags.join(' ')}`);
  return KINDS.find(k => (k.ml ? unit === 'ml' : unit === 'g' || k.id === 'olie' || k.id === 'yoghurt') && k.match.test(text) && !k.not?.test(text))?.id ?? '';
}

const WORDS: [RegExp, string][] = [
  [/slice|snee|snede|sneetje|tranche|scheibe/, 'snee'], [/plak/, 'plak'], [/wrap|tortilla/, 'wrap'], [/stuk|piece|stuck/, 'stuk'],
  [/koek|biscuit|cookie/, 'koekje'], [/reep|\bbar\b|riegel/, 'reep'], [/glas|glass/, 'glas'], [/eetlepel|tablespoon|tbsp/, 'eetlepel'],
];
/** Leest teksten als "1 slice (32 g)" en "2 sneetjes (70 g)": de naam en het gewicht van één stuk. */
export function readServing(text: string, grams: number): { name: string; grams: number } | null {
  const m = plain(text).match(/^\s*(\d+(?:[.,]\d+)?)?\s*([a-z][a-z ]*)/), word = m && WORDS.find(w => w[0].test(m[2]!));
  if (!word || !(grams > 0)) return null;
  const n = m![1] ? Number(m![1].replace(',', '.')) : 1;
  return n > 0 ? { name: word[1], grams: Math.round(grams / n * 10) / 10 } : null;
}

/** Kiest de eerste portie voor een gescand product: wat het pakje zegt gaat voor, anders een schatting. */
export function firstPortion(kind: string, servingText: string, serving: number): { portion: number; pn: string; guess: boolean } {
  const k = KINDS.find(x => x.id === kind), said = readServing(servingText, serving);
  if (said) return { portion: said.grams, pn: said.name === 'stuk' && k ? k.name : said.name, guess: false };
  if (k) {
    const fits = serving >= k.range[0] && serving <= k.range[1];
    return { portion: fits ? serving : k.typical, pn: k.name, guess: !fits };
  }
  return serving > 0 ? { portion: serving, pn: 'portie', guess: false } : { portion: 0, pn: '', guess: false };
}

/** Alles waarin je dit product kunt tellen, met gram of ml altijd als laatste. */
export function portionsOf(f: Food): Portion[] {
  const out: Portion[] = [], add = (name: string, grams: number, from: Source) => {
    if (grams > 0 && !out.some(p => p.name === name)) out.push({ name, grams, from });
  };
  if (f.portion) add(f.pn || 'portie', f.portion, f.src === 'base' || f.guess ? 'schatting' : f.src === 'web' && !f.own ? 'pakje' : 'eigen');
  const k = KINDS.find(x => x.id === (f.kind ?? (f.src === 'base' ? '' : kindOf(f.name, [], f.unit))));
  if (k) add(k.name, k.typical, 'schatting');
  if (f.serv && !out.some(p => p.grams === f.serv)) add('portie', f.serv, 'pakje');
  if (f.pack && f.pack <= 2000 && !out.some(p => p.grams === f.pack)) add('verpakking', f.pack, 'pakje');
  add(f.unit === 'ml' ? 'ml' : 'gram', 1, 'eigen');
  return out;
}
export const isLoose = (p: Portion): boolean => p.name === 'gram' || p.name === 'ml';

const PLURAL: Record<string, string> = {
  snee: 'sneetjes', plak: 'plakken', stuk: 'stuks', wrap: 'wraps', beschuit: 'beschuiten', broodje: 'broodjes', croissant: 'croissants', glas: 'glazen',
  ei: 'eieren', koekje: 'koekjes', reep: 'repen', rijtje: 'rijtjes', bakje: 'bakjes', schaaltje: 'schaaltjes', handje: 'handjes', eetlepel: 'eetlepels',
  theelepel: 'theelepels', portie: 'porties', verpakking: 'verpakkingen', bol: 'bollen', wafel: 'wafels', schep: 'scheppen', blikje: 'blikjes', blik: 'blikken',
  kop: 'koppen', moot: 'moten', gram: 'gram', ml: 'ml', banaan: 'bananen', appel: 'appels', sinaasappel: 'sinaasappels', tomaat: 'tomaten', paprika: 'paprika’s',
  ui: 'uien', kroket: 'kroketten', frikandel: 'frikandellen', pizza: 'pizza’s',
};
/** Namen die je bij een eigen product kunt kiezen. */
export const PORTION_NAMES = ['portie', 'snee', 'stuk', 'plak', 'broodje', 'wrap', 'koekje', 'reep', 'glas', 'schaaltje', 'handje', 'eetlepel', 'theelepel', 'schep', 'blikje'];

/** "1 snee", "2 sneetjes", "½ portie", "2 × voor 1 snee". */
export function countText(n: number, name: string): string {
  const count = name === 'gram' || name === 'ml' ? nf(n, 1) : n === 0.5 ? '½' : n % 1 === 0.5 ? `${nf(Math.floor(n))}½` : nf(n, 2);
  if (!PLURAL[name]) return n === 1 ? name : `${count} × ${name}`;
  return `${count} ${n > 1 ? PLURAL[name] : name}`;
}
/** Eén stap met de knoppen: hele stuks, met een halve als kleinste; gram gaat per 10. */
export function step(n: number, dir: number, loose: boolean): number {
  if (loose) return Math.max(1, dir > 0 ? Math.floor(n / 10) * 10 + 10 : Math.ceil(n / 10) * 10 - 10 || 1);
  if (dir > 0) return n < 1 ? 1 : Math.floor(n) + 1;
  return n > 1 ? Math.max(1, Math.ceil(n) - 1) : 0.5;
}

const near = (n: number): boolean => n > 0 && n <= 12 && Math.abs(n * 2 - Math.round(n * 2)) < 1e-6;
export interface Count { list: Portion[]; at: number; n: number }
/**
 * Waarmee het tellen begint: de vorige keer, anders één portie, anders 100 gram.
 * Met `keep` blijft het gewicht per stuk zoals het toen was; dat hoort bij een invoer die je aanpast.
 */
export function startCount(f: Food, used?: { amount: number; n?: number; pn?: string }, keep = false): Count {
  const list = portionsOf(f), loose = list.length - 1;
  if (!used) return loose ? { list, at: 0, n: 1 } : { list, at: 0, n: 100 };
  if (used.pn && used.n) {
    const at = list.findIndex(p => p.name === used.pn), grams = Math.round(used.amount / used.n * 100) / 100;
    if (keep && at < 0) return { list: [{ name: used.pn, grams, from: 'eigen' }, ...list], at: 0, n: used.n };
    if (keep && list[at]!.grams !== grams) list[at] = { name: used.pn, grams, from: 'eigen' };
    if (at >= 0) return { list, at, n: used.n };
  } else if (loose && near(used.amount / list[0]!.grams)) return { list, at: 0, n: Math.round(used.amount / list[0]!.grams * 2) / 2 };
  return { list, at: loose, n: used.amount };
}
export const amountOf = ({ list, at, n }: Count): number => Math.round(n * list[at]!.grams * 100) / 100;

type Shape = 'snee' | 'rond' | 'plak' | 'glas' | 'kom' | 'blok';
const SHAPES: Record<string, Shape> = {
  snee: 'snee', 'voor 1 snee': 'snee', plak: 'plak', glas: 'glas', kop: 'glas', blik: 'glas', blikje: 'glas', schaaltje: 'kom', bakje: 'kom', portie: 'kom', handje: 'kom', schep: 'kom',
  beschuit: 'rond', koekje: 'rond', wrap: 'rond', ei: 'rond', bol: 'rond', broodje: 'rond', appel: 'rond', sinaasappel: 'rond', tomaat: 'rond', pizza: 'rond', ui: 'rond', wafel: 'rond',
};
export const shapeOf = (name: string): Shape => SHAPES[name] ?? 'blok';

/** Hiervan teken je er één, hoeveel je er ook neemt: vijf lepels jam is geen vijf potten. */
const ONCE = new Set(['voor 1 snee', 'eetlepel', 'theelepel', 'schep', 'handje', 'verpakking', 'gram', 'ml']);
/** Hoeveel tekeningen er op de band liggen, en of de laatste half is. */
export function drawn(n?: number, pn?: string): { count: number; half: boolean } {
  if (!n || !pn || ONCE.has(pn)) return { count: 1, half: false };
  const count = Math.min(6, Math.max(1, Math.ceil(n))), solid = shapeOf(pn) !== 'glas' && shapeOf(pn) !== 'kom';
  return { count, half: solid && n < 6 && n % 1 > 0 && n % 1 <= 0.5 };
}
