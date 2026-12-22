import 'fake-indexeddb/auto';
import { expect, it } from 'vitest';
import { load, save } from '../src/store';
import type { Entry } from '../src/types';

const e = { id: 'a', date: '2026-01-01', meal: 'o', name: 'Ei', brand: '', unit: 'g', amount: 55, kcal: 143, p: 12.5, c: 0.7, f: 10, pid: '', src: 'base', t: 1 } as Entry;

it('bewaart, leest en verwijdert', async () => {
  expect(await load()).toEqual({ entries: [], products: [], burns: [], goals: null });
  await save([{ kind: 'entries', put: e }]);
  expect((await load()).entries).toEqual([e]);
  await save([{ kind: 'entries', del: 'a' }]);
  expect((await load()).entries).toEqual([]);
});
it('bewaart alles of niets', async () => {
  await expect(save([{ kind: 'entries', put: e }, { kind: 'products', put: {} as never }])).rejects.toBeTruthy();
  expect((await load()).entries).toEqual([]);
});
