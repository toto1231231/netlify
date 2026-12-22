import { readFileSync } from 'node:fs';
import { prepareZXingModule, readBarcodes } from 'zxing-wasm/reader';
import { beforeAll, describe, expect, it } from 'vitest';
import { isStoreCode, modules, normalize, validCode } from '../src/barcode';
import { impossible, missing, parseProduct } from '../src/off';
import { countText, kindOf, portionsOf, readServing, step } from '../src/units';
import { entryFood, plan, productFood, readFood, recent } from '../src/diary';
import { BASE } from '../src/base';
import type { Food } from '../src/types';

beforeAll(() => {
  const file = readFileSync('node_modules/zxing-wasm/dist/reader/zxing_reader.wasm');
  prepareZXingModule({ overrides: { wasmBinary: file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength) as ArrayBuffer } });
});
/** Tekent onze eigen streepjes als plaatje. */
function picture(code: string): ImageData {
  const bits = modules(code), px = 3, quiet = 12, w = (bits.length + quiet * 2) * px, h = 90, data = new Uint8ClampedArray(w * h * 4).fill(255);
  for (let y = 10; y < h - 10; y++) for (let x = 0; x < w; x++) if (bits[Math.floor(x / px) - quiet] === '1') data.fill(0, (y * w + x) * 4, (y * w + x) * 4 + 3);
  return { data, width: w, height: h, colorSpace: 'srgb' } as ImageData;
}

describe('barcode', () => {
  it('controleert het laatste cijfer', () => {
    for (const c of ['8710482533614', '3017624010701', '20067816', '036000291452']) expect(validCode(c), c).toBe(true);
    for (const c of ['8710482533615', '8710482533641', '20067817', '036000291453', '', '123', '87104825336140', 'abcdefgh', '871048253361a']) expect(validCode(c), c).toBe(false);
  });
  it('maakt van UPC-A een EAN-13', () => { expect(normalize('036000291452')).toBe('0036000291452'); expect(validCode('0036000291452')).toBe(true); expect(normalize('20067816')).toBe('20067816'); });
  it('herkent winkelcodes', () => { expect(isStoreCode('2298763003194')).toBe(true); expect(isStoreCode('20067816')).toBe(false); });
  it('tekent streepjes die de scanner ook echt terugleest', async () => {
    for (const c of ['8710482533614', '3017624010701', '0036000291452', '20067816']) {
      const r = await readBarcodes(picture(c), { formats: ['EAN13', 'EAN8', 'UPCA'] });
      expect(r.map(x => normalize(x.text)), c).toEqual([c]);
    }
  });
});

const raw = (o: object = {}) => ({
  product_name: 'Volkoren brood', brands: 'Bakker, Winkel', quantity: '800 g', product_quantity: 800, product_quantity_unit: 'g', categories_tags: ['en:breads'],
  nutriments: { 'energy-kcal_100g': 240, proteins_100g: 11, carbohydrates_100g: 39, fat_100g: 3 }, ...o,
});
const code = '8710482533614', names = (f: Food) => portionsOf(f).map(p => `${p.name} ${p.grams} ${p.from}`);

describe('Open Food Facts', () => {
  it('leest een compleet product', () => {
    expect(parseProduct(raw(), code)).toMatchObject({ name: 'Volkoren brood', brand: 'Bakker', unit: 'g', kcal: 240, p: 11, c: 39, f: 3, code, src: 'web' });
    expect(missing(parseProduct(raw(), code))).toEqual([]);
  });
  it('raadt nooit: wat ontbreekt blijft leeg', () => {
    const f = parseProduct(raw({ product_name: '', nutriments: { 'energy-kcal_100g': 240, fat_100g: '' } }), code);
    expect(f.p).toBeNaN(); expect(f.f).toBeNaN();
    expect(missing(f)).toEqual(['de naam', 'eiwit', 'koolhydraten', 'vet']);
    expect(missing(parseProduct({}, code))).toHaveLength(5);
  });
  it('houdt een echte nul en rekent kJ om', () => {
    const f = parseProduct(raw({ nutriments: { energy_100g: 1004, proteins_100g: 0, carbohydrates_100g: 0, fat_100g: 0 } }), code);
    expect(f).toMatchObject({ kcal: 240, p: 0 }); expect(missing(f)).toEqual([]);
  });
  it('merkt onmogelijke waarden op', () => expect(impossible(parseProduct(raw({ nutriments: { 'energy-kcal_100g': 1004 } }), code))).toBe(true));
  it('herkent ml', () => {
    expect(parseProduct({ quantity: '1,5 l' }, code).unit).toBe('ml'); expect(parseProduct({ quantity: '50 cl' }, code).unit).toBe('ml');
    expect(parseProduct({ quantity: '500 gram' }, code).unit).toBe('g');
  });
});

describe('porties', () => {
  it('brood telt per snee', () => {
    expect(names(parseProduct(raw(), code))).toEqual(['snee 35 schatting', 'verpakking 800 pakje', 'gram 1 eigen']);
    expect(names(parseProduct(raw({ serving_quantity: 38, serving_size: '38 g' }), code))[0]).toBe('snee 38 pakje');
    expect(names(parseProduct(raw({ serving_quantity: 70, serving_size: '2 sneetjes (70 g)' }), code))[0]).toBe('snee 35 pakje');
  });
  it('past de portie op het pakje niet bij één snee, dan blijven beide keuzes over', () =>
    expect(names(parseProduct(raw({ serving_quantity: 70, serving_size: '70 g' }), code)).slice(0, 2)).toEqual(['snee 35 schatting', 'portie 70 pakje']));
  it('herkent echte producten', () => {
    const k = (n: string, t: string[] = [], u: 'g' | 'ml' = 'g') => kindOf(n, t, u);
    expect(k('Fries Roggebrood', ['en:breads', 'en:rye-breads'])).toBe('rogge'); expect(k('Bolletje beschuit', ['en:breads', 'en:rusks'])).toBe('beschuit');
    expect(k('Volkoren knäckebröd', ['en:breads'])).toBe('knackebrod'); expect(k('Whole-wheat tortilla wraps', ['en:breads'])).toBe('wrap');
    expect(k('Tortilla chips')).toBe('chips'); expect(k('Mini rozijnen krenten bollen', ['en:breads'])).toBe('bol');
    expect(k('Magere kwark', ['en:cheeses', 'en:quarks'])).toBe('yoghurt'); expect(k('Cottage cheese', ['en:cheeses'])).toBe('cottage');
    expect(k('Goudse kaas 48+', ['en:cheeses'])).toBe('kaas'); expect(k('Halfvolle melk', ['en:milks'], 'ml')).toBe('drank');
    expect(k('Broodbeleg paprika')).toBe(''); expect(k('Spaghettisaus')).toBe(''); expect(k('Tomaat')).toBe('');
  });
  it('leest de tekst op het pakje', () => {
    expect(readServing('1 slice (32 g)', 32)).toEqual({ name: 'snee', grams: 32 }); expect(readServing('55.5 gram', 55.5)).toBeNull(); expect(readServing('', NaN)).toBeNull();
  });
  it('basisproducten houden hun portie als schatting', () => expect(names(BASE[0]!)).toEqual(['snee 35 schatting', 'gram 1 eigen']));
  it('schrijft aantallen', () => {
    expect([countText(1, 'snee'), countText(2, 'snee'), countText(0.5, 'snee'), countText(1.5, 'snee'), countText(2, 'voor 1 snee'), countText(1, 'voor 1 snee'), countText(80.5, 'gram')])
      .toEqual(['1 snee', '2 sneetjes', '½ snee', '1½ sneetjes', '2 × voor 1 snee', 'voor 1 snee', '80,5 gram']);
  });
  it('telt met plus en min', () => {
    expect([step(1, 1, false), step(0.5, 1, false), step(1.5, 1, false), step(1, -1, false), step(2, -1, false), step(1.5, -1, false), step(0.5, -1, false)]).toEqual([2, 1, 2, 0.5, 1, 1, 0.5]);
    expect([step(100, 1, true), step(85, 1, true), step(85, -1, true), step(10, -1, true), step(1, -1, true)]).toEqual([110, 90, 80, 1, 1]);
  });
  it('onthoudt sneetjes bij de invoer en het portiegewicht bij het product', () => {
    const food = { ...parseProduct(raw(), code), portion: 40, guess: false, own: true };
    const { entry, product } = plan({ food, amount: 80, n: 2, pn: 'snee', meal: 'o', day: '2026-12-22', edited: true, products: [], now: 5 });
    expect(entry).toMatchObject({ amount: 80, n: 2, pn: 'snee', pid: 'c' + code }); expect(product).toMatchObject({ id: 'c' + code, code, portion: 40, own: true });
    expect(names(productFood(product!))[0]).toBe('snee 40 eigen');
    expect(recent([entry], [product!], BASE)[0]!.last).toEqual({ amount: 80, n: 2, pn: 'snee' });
    expect(entryFood(entry, [product!], BASE)).toMatchObject({ portion: 40, pn: 'snee', code });
    expect(plan({ food, amount: 80, meal: 'o', day: 'x', edited: false, products: [], now: 5 }).entry).not.toHaveProperty('pn');
  });
  it('controleert de barcode in het formulier', () => {
    const t = { name: 'X', brand: '', unit: 'g' as const, kcal: '100', p: '1', c: '0', f: '2', portion: '', pn: 'portie', code: '8710482533615' };
    expect(readFood(t)).toMatch(/barcodenummer/); expect(readFood({ ...t, code: '036000291452' })).toMatchObject({ code: '0036000291452' });
  });
});
