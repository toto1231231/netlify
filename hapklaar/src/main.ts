import '@fontsource/sofia-sans/latin-400.css';
import '@fontsource/sofia-sans/latin-500.css';
import '@fontsource/sofia-sans/latin-700.css';
import './style.css';
import { BASE } from './base';
import { readBurn } from './burn';
import { mealAt, shift, today } from './dates';
import { copyMeal, entryFood, mealName, plan, productFood, readFood, recent, search, type FormText } from './diary';
import { nf, num, toInput } from './numbers';
import { DEFAULT_GOALS } from './calc';
import { draftOf, grams, kg, LIMITS, makePlan, readGoals, stepError, STEPS, weekRange, type Draft } from './plan';
import { burnSheet, dietText, goalsView, manualSheet, paceText, paceView, QUESTION, stepView, weightSheet } from './planviews';
import { KEYS, load, save, type Change, type Data } from './store';
import type { Entry, Food, Goals, Meal, Unit } from './types';
import { dayView, foodRow, foodSheet, formSheet, h, sumView } from './views';

const $ = <T extends HTMLElement = HTMLElement>(id: string): T => document.getElementById(id) as T;
const dlg = $<HTMLDialogElement>('dlg');

type FoodSheet = { kind: 'food'; food: Food; amount: number; meal: Meal; edited: boolean; old?: Entry };
type Sheet =
  | { kind: 'add'; meal: Meal; q: string }
  | FoodSheet
  | { kind: 'form'; meal: Meal; food: Partial<Food>; back?: FoodSheet }
  | { kind: 'burn' } | { kind: 'manual' } | { kind: 'weight' }
  | { kind: 'wizard'; step: number; draft: Draft };

let data: Data = { entries: [], products: [], burns: [], goals: null, plan: null, weights: [] };
let tab: 'day' | 'goals' = 'day';
let day = today(), lastToday = day, sheet: Sheet | null = null, results: Food[] = [];

/* ---------- opslaan ---------- */
/** Schrijft weg en laadt opnieuw. Geeft een functie terug die alles terugzet, of null als het misging. */
async function commit(changes: Change[]): Promise<Change[] | null> {
  const inverse = changes.map((c): Change => {
    const key = KEYS[c.kind], id = 'del' in c ? c.del : String((c.put as unknown as Record<string, unknown>)[key]);
    const now = data[c.kind], rows = (Array.isArray(now) ? now : now ? [now] : []) as unknown as Record<string, unknown>[];
    // Doelen uit een oudere versie kunnen zonder id in het geheugen staan; er is er maar één.
    const old = c.kind === 'goals' || c.kind === 'plan' ? rows[0] : rows.find(x => x[key] === id);
    return (old ? { kind: c.kind, put: { ...old, [key]: id } } : { kind: c.kind, del: id }) as Change;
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
function render(): void {
  $('day').hidden = tab !== 'day'; $('goals').hidden = tab !== 'goals'; $('fab').hidden = tab !== 'day';
  if (tab === 'day') $('day').innerHTML = dayView(data, day, day === today() && tipClosed !== day);
  else $('goals').innerHTML = goalsView(data);
  document.querySelectorAll<HTMLElement>('nav button').forEach(b => b.dataset.v === tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
}
const TIP = 'hapklaar:tip';
let tipClosed = ((): string | null => { try { return localStorage.getItem(TIP); } catch { return null; } })();

function ui(title: string, body: string, foot = ''): void {
  $('st').textContent = title; $('sb').innerHTML = body; $('sf').innerHTML = foot; $('sf').hidden = !foot;
}
function open(s: Sheet): void {
  sheet = s;
  const full = s.kind === 'wizard';
  dlg.classList.toggle('full', full); $('back').hidden = !full; $('prog').hidden = !full;
  if (s.kind === 'add') {
    ui(`Toevoegen aan ${mealName(s.meal).toLowerCase()}`, `<input id="q" type="search" placeholder="Zoek een product" aria-label="Zoek een product" autocomplete="off" value="${h(s.q)}"><button class="alt" data-a="new" style="margin-top:10px">Zelf invoeren</button><div id="res"></div>`);
    showResults();
  } else if (s.kind === 'food') {
    ui(s.food.name, foodSheet(s.food, s.amount, s.meal), s.old
      ? '<div class="two"><button class="alt" data-a="rm">Verwijderen</button><button class="main" data-a="save">Opslaan</button></div>'
      : `<button class="main" data-a="save">Toevoegen aan ${mealName(s.meal).toLowerCase()}</button>`);
  } else if (s.kind === 'wizard') {
    openStep(s);
  } else if (s.kind === 'burn') {
    const now = data.burns.find(b => b.date === day)?.kcal, save = '<button class="main" type="submit" form="bf">Opslaan</button>';
    ui('Verbrande kcal', burnSheet(day, now, !!data.goals?.addBurn), now == null ? save : `<div class="two"><button class="alt" data-a="burnrm">Wissen</button>${save}</div>`);
  } else if (s.kind === 'weight') {
    ui('Gewicht bijwerken', weightSheet(toInput(weightNow() ?? NaN)), '<button class="main" type="submit" form="wf">Opslaan</button>');
  } else if (s.kind === 'manual') {
    ui('Doelen zelf invullen', manualSheet(data.goals ?? DEFAULT_GOALS), '<button class="main" type="submit" form="gf">Opslaan</button>');
    showSum();
  } else {
    ui(s.back ? 'Waarden aanpassen' : 'Nieuw product', formSheet(s.food, data.products.some(p => p.id === s.food.pid)), '<button class="main" type="submit" form="ff">Verder</button>');
  }
  if (!dlg.open) dlg.showModal();
  $('sb').scrollTop = 0;
  $('st').focus();
}
const weightNow = (): number | undefined => [...data.weights].sort((a, b) => a.date.localeCompare(b.date)).at(-1)?.kg;
const gram = (k: string) => $<HTMLInputElement>('g-' + k).value;
function showSum(): void {
  $('gsum').textContent = `Je macro’s tellen samen op tot ongeveer ${nf((num(gram('p')) || 0) * 4 + (num(gram('c')) || 0) * 4 + (num(gram('f')) || 0) * 9)} kcal.`;
}

/* ---------- vragenlijst ---------- */
type Wizard = Extract<Sheet, { kind: 'wizard' }>;
function openStep(s: Wizard): void {
  const step = STEPS[s.step]!, n = STEPS.length - 1, at = Math.min(s.step + 1, n);
  $('back').style.visibility = s.step ? '' : 'hidden';
  $('prog').innerHTML = STEPS.slice(0, n).map((_, i) => `<i class="${i < at ? 'on' : ''}"></i>`).join('');
  $('prog').setAttribute('aria-valuemax', String(n)); $('prog').setAttribute('aria-valuenow', String(at));
  ui(QUESTION[step], `<div class="wz">${stepView(step, s.draft, today())}<p id="ferr" class="err ctr" role="alert" hidden></p></div>`,
    `<button class="main" data-a="next-step">${step === 'overzicht' ? 'Gebruik dit plan' : 'Volgende'}</button>`);
  if (step === 'doel') showPace(true);
  if (step === 'verdeling') watchCards(s);
}
/** Toont de schuif zodra er een geldig, ander streefgewicht staat. */
function showPace(rebuild: boolean): void {
  if (sheet?.kind !== 'wizard') return;
  const d = sheet.draft, box = $('pace');
  if (stepError('doel', d) || kg(d.target) === kg(d.weight)) { box.innerHTML = ''; return; }
  if (rebuild) {
    const r = weekRange(kg(d.weight), kg(d.target));
    if (!(d.weeks >= r.min && d.weeks <= r.max)) d.weeks = r.start;
    box.innerHTML = paceView(d);
  }
  const t = paceText(d);
  box.className = t.level; $('ptop').innerHTML = t.top; $('ptext').innerHTML = t.text;
}
function pickDiet(id: string): void {
  if (sheet?.kind !== 'wizard' || sheet.draft.diet === id) return;
  sheet.draft.diet = id;
  $('cards').querySelectorAll<HTMLElement>('.dc').forEach(c => c.setAttribute('aria-pressed', String(c.dataset.v === id)));
  $('diet').innerHTML = dietText(sheet.draft); $('ferr').hidden = true;
}
/** De kaart die na het vegen in het midden staat, is gekozen. */
function watchCards(s: Wizard): void {
  const box = $('cards'), cards = [...box.querySelectorAll<HTMLElement>('.dc')], mid = (c: HTMLElement) => c.offsetLeft + c.offsetWidth / 2 - box.offsetLeft - box.clientWidth / 2;
  let wait = 0;
  // De dialoog moet zichtbaar zijn voordat er gescrold kan worden.
  requestAnimationFrame(() => {
    box.scrollLeft = mid(cards.find(c => c.dataset.v === s.draft.diet)!);
    box.addEventListener('scroll', () => {
      clearTimeout(wait);
      wait = window.setTimeout(() => {
        if (box.isConnected) pickDiet([...cards].sort((a, b) => Math.abs(mid(a) - box.scrollLeft) - Math.abs(mid(b) - box.scrollLeft))[0]!.dataset.v!);
      }, 120);
    });
  });
}
const fail = (text: string): void => { $('ferr').textContent = text; $('ferr').hidden = false; $('ferr').scrollIntoView({ block: 'nearest' }); };

async function usePlan(d: Draft): Promise<void> {
  const { plan } = makePlan(d, today());
  const goals: Goals & { id: 'goals' } = { id: 'goals', ...grams(plan.kcal, plan.split), addBurn: data.goals?.addBurn ?? false };
  const done = await commitToast([{ kind: 'plan', put: plan }, { kind: 'goals', put: goals }, { kind: 'weights', put: { date: today(), kg: plan.start } }], 'Je plan staat klaar.');
  if (done) { dlg.close(); tab = 'goals'; render(); scrollTo(0, 0); }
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
    if (f && sheet?.kind === 'add') open({ kind: 'food', food: f, amount: f.lastAmount ?? (f.portion || 100), meal: sheet.meal, edited: false });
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
  tab: b => { tab = b.dataset.v as typeof tab; render(); scrollTo(0, 0); },
  tipoff: () => { tipClosed = today(); try { localStorage.setItem(TIP, tipClosed); } catch { /* alleen voor nu onthouden */ } render(); },
  wizard: () => open({ kind: 'wizard', step: 0, draft: draftOf(data.plan, weightNow()) }),
  back: () => { if (sheet?.kind === 'wizard' && sheet.step) open({ ...sheet, step: sheet.step - 1 }); },
  'next-step': () => {
    if (sheet?.kind !== 'wizard') return;
    const step = STEPS[sheet.step]!, error = stepError(step, sheet.draft);
    if (error) return fail(error);
    if (step === 'overzicht') return usePlan(sheet.draft);
    open({ ...sheet, step: sheet.step + 1 });
  },
  choose: b => {
    if (sheet?.kind !== 'wizard') return;
    Object.assign(sheet.draft, { [b.dataset.k!]: b.dataset.v });
    b.parentElement!.querySelectorAll('.opt').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    if (b.dataset.k === 'job') $('hours').hidden = b.dataset.v === 'geen';
    $('ferr').hidden = true;
  },
  bump: b => {
    if (sheet?.kind !== 'wizard') return;
    const k = b.dataset.k as keyof typeof LIMITS, [min, max] = LIMITS[k];
    sheet.draft[k] = Math.min(max, Math.max(min, sheet.draft[k] + Number(b.dataset.v)));
    $('o-' + k).textContent = String(sheet.draft[k]); $('ferr').hidden = true;
  },
  diet: b => { pickDiet(b.dataset.v!); b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); },
  manual: () => open({ kind: 'manual' }),
  weight: () => open({ kind: 'weight' }),
  burn: () => open({ kind: 'burn' }),
  burnrm: async () => { if (await commitToast([{ kind: 'burns', del: day }], 'Gewist.')) dlg.close(); },
  paste: async () => {
    let text = '';
    try { text = await navigator.clipboard.readText(); } catch { return fail('Plakken lukt niet. Houd het vak ingedrukt en kies Plak, of typ het getal.'); }
    if (sheet?.kind !== 'burn') return;
    $<HTMLInputElement>('bi').value = text.trim().split('\n')[0]!.slice(0, 40);
    await saveBurn(text);
  },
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
async function saveBurn(text: string): Promise<void> {
  const n = readBurn(text);
  if (Number.isNaN(n)) return fail(text.split('\n').filter(x => /\d/.test(x)).length > 1 ? 'Dit zijn meerdere getallen. Zet Group By op Day in je opdracht.' : 'Vul één getal in tussen 0 en 10.000.');
  if (await commitToast([{ kind: 'burns', put: { date: day, kcal: n, t: Date.now() } }], `${nf(n)} kcal verbrand opgeslagen.`)) dlg.close();
}
$('sb').addEventListener('submit', async e => {
  e.preventDefault();
  if (busy) return;
  busy = true;
  try {
    if (sheet?.kind === 'burn') await saveBurn($<HTMLInputElement>('bi').value);
    else if (sheet?.kind === 'weight') {
      const v = kg($<HTMLInputElement>('wk').value);
      if (!(v >= 35 && v <= 300)) return fail('Vul je gewicht in kilo in, tussen 35 en 300.');
      if (await commitToast([{ kind: 'weights', put: { date: today(), kg: v } }], 'Gewicht bijgewerkt.')) dlg.close();
    } else if (sheet?.kind === 'manual') {
      const g = readGoals({ kcal: gram('kcal'), p: gram('p'), c: gram('c'), f: gram('f') }, !!data.goals?.addBurn);
      if (typeof g === 'string') return fail(g);
      if (await commitToast([{ kind: 'goals', put: { id: 'goals', ...g } }], 'Je doelen zijn opgeslagen.')) dlg.close();
    }
  } finally { busy = false; }
  if (sheet?.kind !== 'form') return;
  const { back, food, meal } = sheet, r = readFood(formText(), back ? food as Food : undefined);
  if (typeof r === 'string') { $('ferr').textContent = r; $('ferr').hidden = false; $('ferr').scrollIntoView({ block: 'center' }); return; }
  open(back ? { ...back, food: r, edited: true } : { kind: 'food', food: r, amount: r.portion || 100, meal, edited: true });
});
$('sb').addEventListener('input', e => {
  const t = e.target as HTMLInputElement;
  if (sheet?.kind === 'add' && t.id === 'q') { sheet.q = t.value; showResults(); }
  if (sheet?.kind === 'manual') showSum();
  if (sheet?.kind === 'wizard') {
    const d = sheet.draft, k = t.dataset.d;
    if (t.id === 'weeks') { d.weeks = Number(t.value); showPace(false); }
    else if (k?.startsWith('own.')) d.own[k.slice(4) as 'c' | 'p' | 'f'] = t.value;
    else if (k) { Object.assign(d, { [k]: t.value }); if (k === 'target') { d.weeks = 0; showPace(true); } }
    $('ferr').hidden = true;
  }
  if (sheet?.kind === 'food' && t.id === 'am') { sheet.amount = num(t.value) || 0; $('calc').innerHTML = sumView(sheet.food, sheet.amount); }
});
$('goals').addEventListener('change', e => {
  const t = e.target as HTMLInputElement;
  if (t.id === 'addburn' && data.goals) void commitToast([{ kind: 'goals', put: { ...data.goals, id: 'goals', addBurn: t.checked } }], t.checked ? 'Verbrande kcal tellen nu mee.' : 'Verbrande kcal tellen niet meer mee.');
});
$('day').addEventListener('change', e => {
  const t = e.target as HTMLInputElement;
  if (t.id === 'date') { if (t.value) go(t.value); else t.value = day; }
});
$('sb').addEventListener('keydown', e => {
  if (e.key === 'Enter' && sheet?.kind === 'wizard' && (e.target as HTMLElement).matches('input')) { e.preventDefault(); $('sf').querySelector<HTMLElement>('.main')?.click(); }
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
