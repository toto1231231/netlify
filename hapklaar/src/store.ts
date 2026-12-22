import type { Burn, Entry, Goals, Product } from './types';

/** Alles staat op het apparaat zelf, in IndexedDB. Geen account en geen server. */
interface Rows { entries: Entry; products: Product; burns: Burn; goals: Goals & { id: 'goals' } }
type Kind = keyof Rows;
export type Change = { [K in Kind]: { kind: K; put: Rows[K] } | { kind: K; del: string } }[Kind];

const KEYS: Record<Kind, string> = { entries: 'id', products: 'id', burns: 'date', goals: 'id' };
const KINDS = Object.keys(KEYS) as Kind[];

let db: Promise<IDBDatabase> | null = null;

function connect(): Promise<IDBDatabase> {
  return db ??= new Promise<IDBDatabase>((ok, no) => {
    const r = indexedDB.open('hapklaar', 1);
    r.onupgradeneeded = () => { for (const k of KINDS) r.result.createObjectStore(k, { keyPath: KEYS[k] }); };
    r.onsuccess = () => {
      r.result.onclose = () => { db = null; };
      r.result.onversionchange = () => { r.result.close(); db = null; };
      ok(r.result);
    };
    r.onerror = () => { db = null; no(r.error); };
  });
}

async function run<T>(mode: IDBTransactionMode, work: (tx: IDBTransaction) => () => T): Promise<T> {
  const attempt = async () => {
    const d = await connect();
    return new Promise<T>((ok, no) => {
      const tx = d.transaction(KINDS, mode);
      let result: () => T;
      tx.oncomplete = () => ok(result());
      tx.onabort = () => no(tx.error ?? new Error('afgebroken'));
      // Een fout halverwege breekt de transactie niet vanzelf af; dan zou een deel toch bewaard worden.
      try { result = work(tx); } catch (e) { no(e); tx.abort(); }
    });
  };
  // iOS kan de verbinding verbreken als de app op de achtergrond staat: één keer opnieuw verbinden.
  try { return await attempt(); } catch { db = null; return attempt(); }
}

export interface Data { entries: Entry[]; products: Product[]; burns: Burn[]; goals: Goals | null }

export const load = (): Promise<Data> => run('readonly', tx => {
  const all = <K extends Kind>(k: K) => tx.objectStore(k).getAll() as IDBRequest<Rows[K][]>;
  const e = all('entries'), p = all('products'), b = all('burns'), g = all('goals');
  return () => ({ entries: e.result, products: p.result, burns: b.result, goals: g.result[0] ?? null });
});

/** Alle wijzigingen samen, of geen enkele. Pas klaar als het echt is weggeschreven. */
export const save = (changes: Change[]): Promise<void> => run('readwrite', tx => {
  for (const c of changes) {
    const s = tx.objectStore(c.kind);
    if ('put' in c) s.put(c.put); else s.delete(c.del);
  }
  return () => undefined;
});
