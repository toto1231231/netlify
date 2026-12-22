import { describe, expect, it } from 'vitest';
import { BASE } from '../src/base';
import { barSplit, budget, DEFAULT_GOALS, isOdd, portionOf, total } from '../src/calc';
import { dayName, iso, mealAt, monday, shift } from '../src/dates';
import { copyMeal, plan, productFood, readFood, recent, search } from '../src/diary';
import { nf, num, toInput } from '../src/numbers';
import type { Entry, Product } from '../src/types';

const entry = (o: Partial<Entry> = {}): Entry => ({ id: 'e1', date: '2026-03-01', meal: 'o', name: 'Skyr', brand: 'Arla', unit: 'g', amount: 200, kcal: 62, p: 11, c: 4, f: 0.2, pid: 'p1', src: '', t: 1, ...o });
const product = (o: Partial<Product> = {}): Product => ({ id: 'p1', name: 'Skyr', brand: 'Arla', code: '', unit: 'g', kcal: 62, p: 11, c: 4, f: 0.2, portion: 150, pn: 'schaaltje', src: '', url: '', last: 1, ...o });

describe('kcal', () => {
  it('rekent per 100', () => {
    expect(portionOf(entry(), 200)).toEqual({ kcal: 124, p: 22, c: 8, f: 0.4 });
    expect(portionOf(entry(), 0).kcal).toBe(0);
  });
  it('telt op zonder tussentijds af te ronden', () => {
    expect(total([entry({ kcal: 33, amount: 10 }), entry({ kcal: 33, amount: 10 }), entry({ kcal: 33, amount: 10 })]).kcal).toBeCloseTo(9.9);
    expect(total([])).toEqual({ kcal: 0, p: 0, c: 0, f: 0 });
  });
  it('telt verbrande kcal alleen mee als dat aanstaat', () => {
    expect(budget(DEFAULT_GOALS, 400)).toBe(2400);
    expect(budget({ ...DEFAULT_GOALS, addBurn: true }, 400)).toBe(2800);
    expect(budget({ ...DEFAULT_GOALS, addBurn: true })).toBe(2400);
  });
  it('verdeelt de streepjes precies', () => {
    for (let k = 1; k < 4000; k += 37) {
      const b = barSplit({ kcal: k, p: k * 0.07, c: k * 0.11, f: k * 0.03 }, 2400, 60);
      expect(b.p + b.c + b.f).toBe(Math.min(60, Math.max(1, Math.round(k / 40))));
      expect(Math.min(b.p, b.c, b.f)).toBeGreaterThanOrEqual(0);
    }
  });
  it('merkt waarden op die niet kloppen', () => {
    expect(isOdd({ kcal: 539, p: 6.3, c: 57.5, f: 30.9 })).toBe(false);
    expect(isOdd({ kcal: 2228, p: 6.3, c: 57.5, f: 30.9 })).toBe(true);
  });
});

describe('datums (tijdzone Europe/Amsterdam)', () => {
  it('draait in de juiste tijdzone', () => expect(new Date(2026, 6, 1).getTimezoneOffset()).toBe(-120));
  it('gebruikt de lokale dag, ook vlak na middernacht', () => expect(iso(new Date(2026, 6, 1, 0, 30))).toBe('2026-07-01'));
  it('gaat goed over maand, jaar, schrikkeldag en klokwissel', () => {
    expect(shift('2026-12-31', 1)).toBe('2027-01-01');
    expect(shift('2028-02-28', 1)).toBe('2028-02-29');
    for (const d of ['2026-03-28', '2026-03-29', '2026-10-24', '2026-10-25']) expect(shift(shift(d, 1), -1)).toBe(d);
    expect(dayName('2026-03-28', '2026-03-29')).toBe('Gisteren');
    expect(dayName('2026-03-30', '2026-03-29')).toBe('Morgen');
    expect(dayName('2026-10-25', '2026-10-26')).toBe('Gisteren');
  });
  it('begint de week op maandag', () => {
    expect(monday('2026-12-21')).toBe('2026-12-21');
    expect(monday('2026-12-27')).toBe('2026-12-21');
    expect(monday('2027-01-01')).toBe('2026-12-28');
  });
  it('kiest de maaltijd bij het uur', () => expect([3, 8, 12, 16, 19, 22].map(mealAt).join('')).toBe('toltdt'));
});

describe('getallen', () => {
  it('leest Nederlandse invoer', () => {
    expect(num('3,5')).toBe(3.5); expect(num('3.5')).toBe(3.5); expect(num('0.125')).toBe(0.125);
    expect(num('1.200')).toBe(1200); expect(num('1.234,5')).toBe(1234.5); expect(num(' 40 ')).toBe(40);
  });
  it('maakt van leeg of onzin nooit een getal', () => { for (const s of ['', ' ', null, undefined, 'abc', '12g', '-5', '1,2,3', '.', ',']) expect(num(s)).toBeNaN(); });
  it('schrijft Nederlands', () => { expect(nf(1234.56, 1)).toBe('1.234,6'); expect(nf(-0.2)).toBe('0'); expect(toInput(1250.5)).toBe('1250,5'); });
});

describe('dagboek', () => {
  it('heeft geldige basisproducten', () => {
    expect(BASE).toHaveLength(75);
    for (const b of BASE) {
      expect([b.kcal, b.p, b.c, b.f, b.portion].every(Number.isFinite), b.name).toBe(true);
      expect(b.p + b.c + b.f, b.name).toBeLessThanOrEqual(105);
    }
    expect(BASE.filter(b => b.unit === 'ml')).toHaveLength(6);
  });
  it('zoekt zonder accenten en op losse woorden', () => {
    expect(search(BASE, 'huttenkase')[0]?.name).toBe('Hüttenkäse');
    expect(search(BASE, 'rijst witte').map(f => f.name)).toEqual(['Witte rijst, gekookt']);
  });
  it('verandert oude invoer niet als het product wijzigt', () => {
    const e = entry(), p = product();
    const r = plan({ food: { ...productFood(p), kcal: 70 }, amount: 100, meal: 'l', day: '2026-03-02', edited: true, products: [p], now: 9 });
    expect(r.product).toMatchObject({ id: 'p1', kcal: 70 });
    expect(r.entry).toMatchObject({ kcal: 70, date: '2026-03-02' });
    expect(e.kcal).toBe(62);
  });
  it('houdt dag, id en tijd vast bij aanpassen', () => {
    const old = entry();
    const r = plan({ food: { ...productFood(product()) }, amount: 50, meal: 'd', day: '2030-01-01', edited: false, old, products: [], now: 9 });
    expect(r.product).toBeUndefined();
    expect(r.entry).toMatchObject({ id: 'e1', date: '2026-03-01', t: 1, amount: 50, meal: 'd' });
  });
  it('bewaart een basisproduct niet als eigen product, een nieuw product wel', () => {
    const b = { day: 'x', meal: 'o' as const, amount: 1, products: [], now: 1 };
    expect(plan({ ...b, food: BASE[0]!, edited: false }).product).toBeUndefined();
    const r = plan({ ...b, food: { ...BASE[0]!, src: '' }, edited: true });
    expect(r.entry.pid).toBe(r.product!.id);
  });
  it('gebruikt bij Laatst gegeten de actuele productwaarden, zonder dubbelen', () => {
    const r = recent([entry({ id: 'a', t: 1 }), entry({ id: 'b', t: 2, amount: 175 })], [product({ kcal: 65 })], BASE);
    expect(r).toHaveLength(1);
    expect(r[0]).toMatchObject({ kcal: 65, last: { amount: 175 } });
  });
  it('kopieert alleen die maaltijd van de dag ervoor', () => {
    const c = copyMeal([entry(), entry({ id: 'e2', meal: 'l' }), entry({ id: 'e3', date: '2026-02-27' })], '2026-03-02', 'o', 50);
    expect(c).toHaveLength(1);
    expect(c[0]).toMatchObject({ date: '2026-03-02', kcal: 62, t: 50 });
    expect(c[0]!.id).not.toBe('e1');
  });
  it('weigert lege en onmogelijke waarden', () => {
    const t = { name: 'X', brand: '', unit: 'g' as const, kcal: '100', p: '1', c: '0', f: '2', portion: '', pn: 'portie', code: '' };
    expect(readFood(t)).toMatchObject({ kcal: 100, c: 0, portion: 0 });
    expect(readFood({ ...t, p: '' })).toMatch(/Vul calorieën/);
    expect(readFood({ ...t, name: ' ' })).toMatch(/naam/);
    expect(readFood({ ...t, kcal: '2228' })).toMatch(/kan niet/);
    expect(readFood({ ...t, portion: 'abc' })).toMatch(/portie/);
  });
});
