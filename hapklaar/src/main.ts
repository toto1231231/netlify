import '@fontsource/sofia-sans/latin-400.css';
import '@fontsource/sofia-sans/latin-500.css';
import '@fontsource/sofia-sans/latin-700.css';
import './style.css';
import { BASE } from './base';
import { mealAt, shift, today } from './dates';
import { copyMeal, entryFood, mealName, plan, productFood, readFood, recent, search, type FormText } from './diary';
import { num, toInput } from './numbers';
import { load, save, type Change, type Data } from './store';
import type { Entry, Food, Meal, Unit } from './types';
import { dayView, foodRow, foodSheet, formSheet, h, sumView } from './views';

const $ = <T extends HTMLElement = HTMLElement>(id: string): T => document.getElementById(id) as T;
const dlg = $<HTMLDialogElement>('dlg');

type FoodSheet = { kind: 'food'; food: Food; amount: number; meal: Meal; edited: boolean; old?: Entry };
type Sheet =
  | { kind: 'add'; meal: Meal; q: string }
  | FoodSheet
  | { kind: 'form'; meal: Meal; food: Partial<Food>; back?: FoodSheet };

let data: Data = { entries: [], products: [], burns: [], goals: null };
let day = today(), lastToday = day, sheet: Sheet | null = null, results: Food[] = [];

/* ---------- opslaan ---------- */
/** Schrijft weg en laadt opnieuw. Geeft een functie terug die alles terugzet, of null als het misging. */
async function commit(changes: Change[]): Promise<Change[] | null> {
  const inverse = changes.map((c): Change => {
    const id = 'del' in c ? c.del : 'date' in c.put && c.kind === 'burns' ? c.put.date : (c.put as { id: string }).id;
    const old = c.kind === 'entries' ? data.entries.find(x => x.id === id)
      : c.kind === 'products' ? data.products.find(x => x.id === id)
      : c.kind === 'burns' ? data.burns.find(x => x.date === id) : data.goals;
    return (old ? { kind: c.kind, put: old } : { kind: c.kind, del: id }) as Change;
  });
  try {
    await save(changes);
    data = await load();
    render();
    return inverse;
  } catch {
    toast('Opslaan lukt niet. Er is niets gewijzigd. Probeer het opnieuw.');
    return null;
  }
}
async function commitToast(changes: Change[], text: string): Promise<boolean> {
  const inverse = await commit(changes);
  if (inverse) toast(text, inverse);
  return !!inverse;
}

/* ---------- schermen ---------- */
function render(): void { $('day').innerHTML = dayView(data, day); }

function ui(title: string, body: string, foot = ''): void {
  $('st').textContent = title; $('sb').innerHTML = body; $('sf').innerHTML = foot; $('sf').hidden = !foot;
}
function open(s: Sheet): void {
  sheet = s;
  if (s.kind === 'add') {
    ui(`Toevoegen aan ${mealName(s.meal).toLowerCase()}`, `<input id="q" type="search" placeholder="Zoek een product" aria-label="Zoek een product" autocomplete="off" value="${h(s.q)}"><button class="alt" data-a="new" style="margin-top:10px">Zelf invoeren</button><div id="res"></div>`);
    showResults();
  } else if (s.kind === 'food') {
    ui(s.food.name, foodSheet(s.food, s.amount, s.meal), s.old
      ? '<div class="two"><button class="alt" data-a="rm">Verwijderen</button><button class="main" data-a="save">Opslaan</button></div>'
      : `<button class="main" data-a="save">Toevoegen aan ${mealName(s.meal).toLowerCase()}</button>`);
  } else {
    ui(s.back ? 'Waarden aanpassen' : 'Nieuw product', formSheet(s.food, data.products.some(p => p.id === s.food.pid)), '<button class="main" type="submit" form="ff">Verder</button>');
  }
  if (!dlg.open) dlg.showModal();
  $('sb').scrollTop = 0;
  $('st').focus();
}
function showResults(): void {
  if (sheet?.kind !== 'add') return;
  results = [];
  const group = (title: string, list: Food[]) => list.length ? `<h3>${title}</h3>${list.map(f => foodRow(f, results.push(f) - 1)).join('')}` : '';
  if (sheet.q.trim()) {
    const own = [...data.products].sort((a, b) => b.last - a.last).map(productFood);
    $('res').innerHTML = group('Mijn producten', search(own, sheet.q)) + group('Basisproducten', search(BASE, sheet.q))
      || '<p class="mute" style="margin:20px 0">Niet gevonden. Voer het product zelf in, dan staat het de volgende keer in je lijst.</p>';
  } else {
    $('res').innerHTML = group('Laatst gegeten', recent(data.entries, data.products, BASE)) + group('Basisproducten', BASE);
  }
}

/* ---------- melding met ongedaan maken ---------- */
let undo: Change[] | null = null, timer = 0;
function toast(text: string, inverse: Change[] | null = null): void {
  const el = $('toast');
  undo = inverse;
  el.firstElementChild!.textContent = text;
  (el.lastElementChild as HTMLElement).hidden = !inverse;
  if (el.matches(':popover-open')) el.hidePopover(); // opnieuw tonen zet hem boven een open venster
  el.showPopover();
  clearTimeout(timer);
  timer = window.setTimeout(hideToast, inverse ? 6000 : 3500);
}
const hideToast = (): void => { undo = null; if ($('toast').matches(':popover-open')) $('toast').hidePopover(); };

/* ---------- knoppen ---------- */
const go = (d: string): void => { day = d; render(); };
let busy = false;

const ACTIONS: Record<string, (b: HTMLElement) => unknown> = {
  prev: () => go(shift(day, -1)),
  next: () => go(shift(day, 1)),
  close: () => dlg.close(),
  add: b => open({ kind: 'add', meal: b.dataset.m as Meal ?? mealAt(new Date().getHours()), q: '' }),
  new: () => { if (sheet?.kind === 'add') open({ kind: 'form', meal: sheet.meal, food: { name: sheet.q.trim(), unit: 'g' } }); },
  pick: b => {
    const f = results[Number(b.dataset.i)];
    if (f && sheet) open({ kind: 'food', food: f, amount: f.lastAmount ?? (f.portion || 100), meal: sheet.meal, edited: false });
  },
  entry: b => {
    const e = data.entries.find(x => x.id === b.dataset.id);
    if (e) open({ kind: 'food', food: entryFood(e, data.products, BASE), amount: e.amount, meal: e.meal, edited: false, old: e });
  },
  amt: b => {
    if (sheet?.kind !== 'food') return;
    sheet.amount = Number(b.dataset.v);
    $<HTMLInputElement>('am').value = toInput(sheet.amount);
    $('calc').innerHTML = sumView(sheet.food, sheet.amount);
  },
  meal: b => {
    if (sheet?.kind !== 'food') return;
    sheet.meal = b.dataset.m as Meal;
    $('sb').querySelectorAll('[data-a=meal]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    if (!sheet.old) $('sf').querySelector('.main')!.textContent = `Toevoegen aan ${mealName(sheet.meal).toLowerCase()}`;
  },
  edit: () => { if (sheet?.kind === 'food') open({ kind: 'form', meal: sheet.meal, food: { ...sheet.food }, back: sheet }); },
  save: async () => {
    if (sheet?.kind !== 'food') return;
    const s = sheet;
    if (!(s.amount > 0 && s.amount <= 10000)) { $('am').focus(); return toast('Vul een hoeveelheid in tussen 0 en 10.000.'); }
    const { entry, product } = plan({ ...s, day, products: data.products, now: Date.now() });
    const changes: Change[] = [{ kind: 'entries', put: entry }];
    if (product) changes.push({ kind: 'products', put: product });
    if (await commitToast(changes, s.old ? 'Aangepast.' : `${s.food.name} toegevoegd.`)) dlg.close();
  },
  rm: async () => {
    if (sheet?.kind === 'food' && sheet.old && await commitToast([{ kind: 'entries', del: sheet.old.id }], 'Verwijderd.')) dlg.close();
  },
  forget: async () => {
    if (sheet?.kind === 'form' && sheet.food.pid && await commitToast([{ kind: 'products', del: sheet.food.pid }], 'Verwijderd uit je producten.')) dlg.close();
  },
  copy: b => commitToast(copyMeal(data.entries, day, b.dataset.m as Meal, Date.now()).map(put => ({ kind: 'entries', put })),
    'Overgenomen.'),
  undo: async () => { const u = undo; hideToast(); if (u) await commit(u); },
};

document.addEventListener('click', async e => {
  if (e.target === dlg) return dlg.close();
  const b = (e.target as Element).closest<HTMLElement>('[data-a]');
  if (!b || busy) return; // dubbel tikken mag niet twee keer opslaan
  busy = true;
  try { await ACTIONS[b.dataset.a!]?.(b); } finally { busy = false; }
});

const formText = (): FormText => {
  const v = (k: string) => $<HTMLInputElement>('f-' + k).value;
  return { name: v('name'), brand: v('brand'), unit: v('unit') as Unit, kcal: v('kcal'), p: v('p'), c: v('c'), f: v('f'), portion: v('portion') };
};
$('sb').addEventListener('submit', e => {
  e.preventDefault();
  if (sheet?.kind !== 'form') return;
  const { back, food, meal } = sheet, r = readFood(formText(), back ? food as Food : undefined);
  if (typeof r === 'string') { $('ferr').textContent = r; $('ferr').hidden = false; $('ferr').scrollIntoView({ block: 'center' }); return; }
  open(back ? { ...back, food: r, edited: true } : { kind: 'food', food: r, amount: r.portion || 100, meal, edited: true });
});
$('sb').addEventListener('input', e => {
  const t = e.target as HTMLInputElement;
  if (sheet?.kind === 'add' && t.id === 'q') { sheet.q = t.value; showResults(); }
  if (sheet?.kind === 'food' && t.id === 'am') { sheet.amount = num(t.value) || 0; $('calc').innerHTML = sumView(sheet.food, sheet.amount); }
});
$('sb').addEventListener('keydown', e => {
  if (e.key === 'Enter' && (e.target as Element).id === 'am') $('sf').querySelector<HTMLElement>('.main')?.click();
  if (e.key === 'Enter' && (e.target as Element).id === 'q') (e.target as HTMLElement).blur();
});
dlg.addEventListener('close', () => { sheet = null; });

/* Het iOS-toetsenbord schuift over de pagina heen: houd de knop onderaan in beeld. */
const vv = window.visualViewport;
const fit = (): void => document.documentElement.style.setProperty('--kb', `${Math.max(0, Math.round(innerHeight - (vv?.height ?? innerHeight)))}px`);
vv?.addEventListener('resize', fit);

/* ---------- start ---------- */
async function refresh(): Promise<void> {
  try { data = await load(); render(); }
  catch { $('day').innerHTML = '<p class="note" style="margin:16px">Je dagboek kan niet worden geopend. Sluit de app helemaal en open hem opnieuw. Gebruik je privémodus? Dan kan de app niets bewaren.</p>'; $('fab').hidden = true; }
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  if (today() !== lastToday) { if (day === lastToday && !sheet) day = today(); lastToday = today(); }
  void refresh();
});
void refresh();
void navigator.storage?.persist?.().catch(() => false);
if (import.meta.env.PROD && 'serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
