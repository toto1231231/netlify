import { beforeAll, describe, expect, it, vi } from 'vitest';
import { ARTS, artOf } from '../src/art';
import { BASE } from '../src/base';
import { drawn } from '../src/units';
import type { Entry } from '../src/types';

let fact: typeof import('../src/receipt').fact, beltView: typeof import('../src/belt').beltView, receiptView: typeof import('../src/receipt').receiptView;
beforeAll(async () => {
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {} }));
  vi.stubGlobal('document', { documentElement: { toggleAttribute() {} } });
  ({ fact, receiptView } = await import('../src/receipt')); ({ beltView } = await import('../src/belt'));
});
const e = (o: Partial<Entry> = {}): Entry => ({ id: 'a', date: '2026-12-22', meal: 'o', name: 'Volkorenbrood', brand: '', unit: 'g', amount: 105, n: 3, pn: 'snee', kcal: 240, p: 11, c: 39, f: 3, pid: '', src: 'base', t: 1, ...o });
const data = (entries: Entry[]) => ({ entries, products: [], burns: [], goals: null, plan: null, weights: [] });

describe('tekeningen', () => {
  it('elk basisproduct heeft een eigen tekening', () => expect(BASE.filter(f => ['doos', 'fles'].includes(artOf(f.name, f.unit))).map(f => f.name)).toEqual([]));
  it('elke soort van de scanner ook', () => {
    for (const k of ['chips', 'knackebrod', 'beschuit', 'cracker', 'wrap', 'croissant', 'bol', 'rogge', 'brood', 'cottage', 'yoghurt', 'mozzarella', 'beleg', 'kaas', 'vleeswaren', 'ei', 'koek', 'reep', 'chocolade', 'noten', 'olie', 'saus', 'ontbijt', 'pasta', 'drank'])
      expect(ARTS, k).toContain(artOf('Xyz', k === 'drank' ? 'ml' : 'g', k));
    expect(artOf('Xyz', 'g', 'brood')).toBe('snee'); expect(artOf('Xyz', 'g')).toBe('doos'); expect(artOf('Xyz', 'ml')).toBe('fles');
  });
  it('kiest op naam het juiste', () => {
    const a = (n: string, u: 'g' | 'ml' = 'g') => artOf(n, u);
    expect([a('Sinaasappelsap', 'ml'), a('Sinaasappel'), a('Tomatenketchup'), a('Tomatensoep'), a('Kaasbroodje'), a('Fries Roggebrood'), a('Tortilla chips'), a('Zoete aardappel'), a('Kokosmelk', 'ml'), a('Chocolademelk', 'ml')])
      .toEqual(['sap', 'sinaasappel', 'saus', 'soep', 'broodje', 'rogge', 'chips', 'aardappel', 'melk', 'melk']);
  });
});
describe('band en bon', () => {
  it('tekent stuks, maximaal zes, en potten één keer', () => {
    expect([drawn(3, 'snee'), drawn(2.5, 'snee'), drawn(0.5, 'snee'), drawn(9, 'snee'), drawn(5, 'eetlepel'), drawn(80, undefined), drawn(1.5, 'glas')])
      .toEqual([{ count: 3, half: false }, { count: 3, half: true }, { count: 1, half: true }, { count: 6, half: false }, { count: 1, half: false }, { count: 1, half: false }, { count: 2, half: false }]);
  });
  it('legt alleen maaltijden met eten op de band en maakt namen veilig', () => {
    const v = beltView(data([e(), e({ id: 'b', meal: 'd', name: '<b>x</b>' })]), '2026-12-22');
    expect(v.match(/beurt/g)).toHaveLength(2); expect(v).not.toContain('<b>x'); expect(v).toContain('Volkorenbrood, 3 sneetjes');
    expect(beltView(data([]), '2026-12-22')).toContain('Leg je eerste product op de band');
  });
  it('bon telt op en oordeelt niet', () => {
    const v = receiptView(data([e(), e({ id: 'b', meal: 'd' })]), '2026-12-22');
    expect(v).toContain('504'); expect(v).toContain('dinsdag 22 december 2026');
    expect([fact([e(), e()], 'vandaag'), fact([e(), e({ name: 'Ei' })], 'op deze dag')]).toEqual(['Je at vandaag één product.', 'Je at op deze dag 2 verschillende producten.']);
  });
});
