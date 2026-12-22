import 'fake-indexeddb/auto';
import { expect, it } from 'vitest';
import { load, save } from '../src/store';
import type { Entry } from '../src/types';

const e = { id: 'a', date: '2026-01-01', meal: 'o', name: 'Ei', brand: '', unit: 'g', amount: 55, kcal: 143, p: 12.5, c: 0.7, f: 10, pid: '', src: 'base', t: 1 } as Entry;

/** Precies de database zoals versie 1 van de app hem maakte. */
const oldVersion = () => new Promise<void>((ok, no) => {
  const r = indexedDB.open('hapklaar', 1);
  r.onupgradeneeded = () => { for (const [k, keyPath] of [['entries', 'id'], ['products', 'id'], ['burns', 'date'], ['goals', 'id']] as const) r.result.createObjectStore(k, { keyPath }); };
  r.onsuccess = () => {
    const tx = r.result.transaction(['entries', 'burns'], 'readwrite');
    tx.objectStore('entries').put(e);
    tx.objectStore('burns').put({ date: '2026-01-01', kcal: 300, t: 1 });
    tx.oncomplete = () => { r.result.close(); ok(); };
  };
  r.onerror = () => no(r.error);
});

it('houdt het dagboek van versie 1 bij de upgrade', async () => {
  await oldVersion();
  expect(await load()).toEqual({ entries: [e], products: [], burns: [{ date: '2026-01-01', kcal: 300, t: 1 }], goals: null, plan: null, weights: [] });
});
it('bewaart en verwijdert, ook in de nieuwe onderdelen', async () => {
  await save([{ kind: 'weights', put: { date: '2026-01-02', kg: 80 } }, { kind: 'entries', del: 'a' }]);
  expect(await load()).toMatchObject({ entries: [], weights: [{ date: '2026-01-02', kg: 80 }] });
});
it('bewaart alles of niets', async () => {
  await expect(save([{ kind: 'entries', put: e }, { kind: 'products', put: {} as never }])).rejects.toBeTruthy();
  expect((await load()).entries).toEqual([]);
});
