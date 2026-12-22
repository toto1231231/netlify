import '@fontsource/sofia-sans/latin-400.css';
import '@fontsource/sofia-sans/latin-500.css';
import '@fontsource/sofia-sans/latin-700.css';
import '@fontsource/sofia-sans-extra-condensed/latin-700.css';
import '@fontsource/sofia-sans-extra-condensed/latin-800.css';
import './style.css';
import { isStoreCode, normalize, validCode } from './barcode';
import { BASE } from './base';
import { readBurn } from './burn';
import { mealAt, shift, today } from './dates';
import { copyMeal, entryFood, mealName, onDay, plan, productFood, readFood, recent, search, type FormText } from './diary';
import { nf, num, toInput } from './numbers';
import { budget, DEFAULT_GOALS, total } from './calc';
import { draftOf, grams, kg, LIMITS, makePlan, readGoals, stepError, STEPS, weekRange, type Draft } from './plan';
import { burnSheet, dietText, goalsView, manualSheet, paceText, paceView, QUESTION, stepView, weightSheet } from './planviews';
import { impossible, lookup, missing } from './off';
import type { Camera } from './scan';
import { rollBelt, snap, turnBelt } from './belt';
import { countUp, fade, moving, play, pop, setMotion } from './motion';
import { receiptView } from './receipt';
import { KEYS, load, save, type Change, type Data } from './store';
import type { Entry, Food, Goals, Meal, Unit } from './types';
import { amountOf, isLoose, startCount, step as stepCount, type Count } from './units';
import { codeSvg, dayView, filledBars, foodRow, foodSheet, formSheet, fromText, h, labelView, piecesView, SCAN, scanSheet } from './views';

const $ = <T extends HTMLElement = HTMLElement>(id: string): T => document.getElementById(id) as T;
const dlg = $<HTMLDialogElement>('dlg');

type FoodSheet = { kind: 'food'; food: Food; meal: Meal; edited: boolean; old?: Entry } & Count;
type Sheet =
  | { kind: 'add'; meal: Meal; q: string }
  | FoodSheet
  | { kind: 'form'; meal: Meal; food: Partial<Food>; back?: FoodSheet; why?: string }
  | { kind: 'scan'; meal: Meal; code?: string }
  | { kind: 'bon' } | { kind: 'burn' } | { kind: 'manual' } | { kind: 'weight' }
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
let shown = { day: '', n: 0, kcal: 0, left: 0 };
function render(): void {
  $('day').hidden = tab !== 'day'; $('goals').hidden = tab !== 'goals'; $('fab').hidden = tab !== 'day';
  if (tab === 'day') {
    const was = shown, same = was.day === day, old = same ? snap() : null;
    const sum = total(onDay(data.entries, day)), max = budget(data.goals ?? DEFAULT_GOALS, data.burns.find(x => x.date === day)?.kcal);
    $('day').innerHTML = dayView(data, day, day === today() && tipClosed !== day, same ? was.n : Infinity);
    shown = { day, n: filledBars(data, day), kcal: Math.round(sum.kcal), left: Math.abs(Math.round(max - sum.kcal)) };
    // Alleen wat veranderde beweegt; opnieuw openen speelt niets af.
    if (old) {
      const wait = dlg.open ? 80 : 0, [eaten, left] = document.querySelectorAll('.digits strong');
      rollBelt(old, wait);
      countUp(eaten, was.kcal, shown.kcal, nf, 320, wait + 200); countUp(left, was.left, shown.left, nf, 320, wait + 200);
    } else if (was.day) { turnBelt(day > was.day ? 1 : -1); fade($('list')); }
  }
  else $('goals').innerHTML = goalsView(data);
  document.querySelectorAll<HTMLElement>('nav button').forEach(b => b.dataset.v === tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
}
const TIP = 'hapklaar:tip';
let tipClosed = ((): string | null => { try { return localStorage.getItem(TIP); } catch { return null; } })();

function ui(title: string, body: string, foot = ''): void {
  $('st').textContent = title; $('sb').innerHTML = body; $('sf').innerHTML = foot; $('sf').hidden = !foot;
}
/** Sluit het venster met een korte beweging. Het dagboek eronder is dan al bijgewerkt. */
let closing = 0;
function closeDlg(): void {
  if (!dlg.open || closing) return;
  endScan(); sheet = null;
  if (!moving()) return dlg.close();
  dlg.classList.add('uit');
  closing = window.setTimeout(() => { closing = 0; dlg.classList.remove('uit'); dlg.close(); }, 140);
}
function open(s: Sheet): void {
  endScan();
  clearTimeout(closing); closing = 0; dlg.classList.remove('uit');
  const from = sheet;
  sheet = s;
  const full = s.kind === 'wizard';
  dlg.classList.toggle('full', full); dlg.classList.toggle('scan', s.kind === 'scan'); $('back').hidden = !full; $('prog').hidden = !full;
  if (s.kind === 'add') {
    ui(`Toevoegen aan ${mealName(s.meal).toLowerCase()}`, `<input id="q" type="search" placeholder="Zoek een product" aria-label="Zoek een product" autocomplete="off" value="${h(s.q)}"><div class="two" style="margin-top:10px"><button class="alt" data-a="scan">${SCAN}Scan barcode</button><button class="alt" data-a="new">Zelf invoeren</button></div><div id="res"></div>`);
    showResults();
  } else if (s.kind === 'food') {
    ui(s.old ? 'Aanpassen' : 'Hoeveel neem je?', foodSheet(s.food, s, s.meal), s.old
      ? '<div class="two"><button class="alt" data-a="rm">Verwijderen</button><button class="main" data-a="save">Opslaan</button></div>'
      : `<button class="main" data-a="save">Toevoegen aan ${mealName(s.meal).toLowerCase()}</button>`);
  } else if (s.kind === 'scan') {
    ui('Scan een barcode', scanSheet());
  } else if (s.kind === 'wizard') {
    openStep(s);
  } else if (s.kind === 'bon') {
    ui('Je bon', receiptView(data, day));
  } else if (s.kind === 'burn') {
    const now = data.burns.find(b => b.date === day)?.kcal, save = '<button class="main" type="submit" form="bf">Opslaan</button>';
    ui('Verbrande kcal', burnSheet(day, now, !!data.goals?.addBurn), now == null ? save : `<div class="two"><button class="alt" data-a="burnrm">Wissen</button>${save}</div>`);
  } else if (s.kind === 'weight') {
    ui('Gewicht bijwerken', weightSheet(toInput(weightNow() ?? NaN)), '<button class="main" type="submit" form="wf">Opslaan</button>');
  } else if (s.kind === 'manual') {
    ui('Doelen zelf invullen', manualSheet(data.goals ?? DEFAULT_GOALS), '<button class="main" type="submit" form="gf">Opslaan</button>');
    showSum();
  } else {
    ui(s.back ? 'Waarden aanpassen' : 'Nieuw product', formSheet(s.food, data.products.some(p => p.id === s.food.pid), s.why), '<button class="main" type="submit" form="ff">Verder</button>');
  }
  if (!dlg.open) dlg.showModal();
  $('sb').scrollTop = 0;
  $('st').focus();
  if (from?.kind === 'wizard' && s.kind === 'wizard' && from.step !== s.step) play($('sb').firstElementChild, [{ transform: `translateX(${s.step > from.step ? 28 : -28}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], 180);
  else if (from && from.kind !== s.kind) fade($('sb'), 140);
  if (s.kind === 'scan') void startCam(s);
}

/* ---------- hoeveelheid ---------- */
const openFood = (food: Food, meal: Meal, used = food.last, old?: Entry): void =>
  open({ kind: 'food', food, meal, edited: false, ...(old ? { old } : {}), ...startCount(food, used, !!old) });
/** Werkt etiket en stuks bij; het invoervak alleen als je niet zelf aan het typen bent. */
function showCount(typing = false): void {
  if (sheet?.kind !== 'food') return;
  $('calc').innerHTML = labelView(sheet.food, sheet); $('pcs').innerHTML = piecesView(sheet);
  if (!typing) $<HTMLInputElement>('am').value = toInput(sheet.n);
}
/** De laatst gekozen snee veert even op. */
const popPiece = (n: number): void => pop($('pcs').querySelector(`[data-v="${Math.ceil(n)}"] svg`));
/** Je woog zelf een stuk: vanaf nu telt dat gewicht voor dit product. */
function setWeight(grams: number): void {
  if (sheet?.kind !== 'food') return;
  const p = sheet.list[sheet.at]!;
  sheet.list[sheet.at] = { ...p, grams, from: 'eigen' };
  if (grams > 0) {
    sheet.food = { ...sheet.food, portion: grams, pn: p.name, own: true, guess: false, src: sheet.food.src === 'base' ? '' : sheet.food.src };
    sheet.edited = true;
    $('pf').textContent = fromText(sheet);
    const chip = $('sb').querySelector(`[data-a=unit][data-i="${sheet.at}"] span`);
    if (chip) chip.textContent = `${nf(grams, 1)} ${sheet.food.unit}`;
  }
  showCount(true);
}

/* ---------- scanner ---------- */
type ScanSheet = Extract<Sheet, { kind: 'scan' }>;
let camera: Camera | null = null, search$: AbortController | null = null, light = false;
/** Camera uit en lopende zoekopdracht stoppen. */
function endScan(): void { camera?.stop(); camera = null; light = false; search$?.abort(); search$ = null; }
const scanSay = (html: string): void => { $('scm').innerHTML = html; };

async function startCam(s: ScanSheet): Promise<void> {
  scanSay('<p>Camera starten</p>');
  try {
    const { startScan } = await import('./scan');
    if (sheet !== s || s.code) return;
    const cam = await startScan($<HTMLVideoElement>('cam'), code => { camera = null; if (sheet === s && !s.code) void findCode(s, code); });
    // Intussen gesloten, of er loopt al een zoekopdracht of andere camera.
    if (sheet !== s || s.code || camera || document.hidden) return cam.stop();
    camera = cam;
    scanSay(`<p>Hou de streepjes in het kader. Is het beeld wazig? Hou je iPhone iets verder weg.</p>${cam.torch ? '<button class="alt" data-a="torch" aria-pressed="false">Lamp aan</button>' : ''}`);
  } catch (e) {
    if (sheet !== s || s.code) return;
    $('view').hidden = true;
    const name = (e as Error).name;
    scanSay(`<p class="note">${name === 'NotAllowedError' ? 'De app mag de camera niet gebruiken. Sluit de app, open hem opnieuw en kies Sta toe als je iPhone erom vraagt. Je kunt het nummer ook typen.'
      : name === 'NotFoundError' || name === 'NotSupportedError' ? 'Er is hier geen camera beschikbaar. Typ het nummer hieronder.' : 'De camera start niet. Sluit andere apps die de camera gebruiken, of typ het nummer.'}</p><button class="alt" data-a="rescan">Probeer opnieuw</button>`);
  }
}
/** Eerst je eigen producten, dan Open Food Facts, anders zelf invullen. */
async function findCode(s: ScanSheet, raw: string): Promise<void> {
  const code = normalize(raw), own = data.products.find(p => p.code === code);
  s.code = code; // vanaf nu mag de camera niets meer overnemen
  endScan();
  const print = (f: Food): void => { openFood(f, s.meal); $('calc').classList.add('print'); };
  if (own) return print(recent(data.entries, data.products, BASE, Infinity).find(f => f.pid === own.id) ?? productFood(own));
  $('view').hidden = false; $('view').innerHTML = `<div class="label hit">${codeSvg(code)}</div>`; $('cf').hidden = true;
  scanSay('<p>Zoeken in Open Food Facts</p>');
  const ctl = search$ = new AbortController(), r = await lookup(code, ctl.signal);
  if (ctl.signal.aborted || sheet !== s) return;
  search$ = null;
  if (!r.ok) return scanSay(`<p class="note">${h(r.why)}</p><div class="two"><button class="alt" data-a="hand" data-v="${code}">Zelf invoeren</button><button class="main" data-a="again" data-v="${code}">Probeer opnieuw</button></div>`);
  const f = r.food;
  if (!f) return byHand(s.meal, code);
  const gaps = missing(f);
  if (gaps.length) return open({ kind: 'form', meal: s.meal, food: f, why: `Open Food Facts mist ${new Intl.ListFormat('nl').format(gaps)}. Neem dit over van het pakje.` });
  if (impossible(f)) return open({ kind: 'form', meal: s.meal, food: f, why: 'De waarden in Open Food Facts kunnen niet kloppen. Vergelijk ze met het pakje.' });
  print(f);
}
const byHand = (meal: Meal, code: string): void => open({
  kind: 'form', meal, food: { unit: 'g', code },
  why: isStoreCode(code) ? 'Dit is een eigen nummer van de winkel en staat niet in Open Food Facts. Vul de waarden van het etiket in. Bij vers afgewogen producten kan het nummer per pakje verschillen.'
    : 'Dit product staat niet in Open Food Facts. Vul de waarden van het pakje één keer in, daarna herkent de scanner het.',
});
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
  if (done) { closeDlg(); tab = 'goals'; render(); scrollTo(0, 0); }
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
  close: () => closeDlg(),
  add: b => open({ kind: 'add', meal: b.dataset.m as Meal ?? mealAt(new Date().getHours()), q: '' }),
  new: () => { if (sheet?.kind === 'add') open({ kind: 'form', meal: sheet.meal, food: { name: sheet.q.trim(), unit: 'g' } }); },
  pick: b => {
    const f = results[Number(b.dataset.i)];
    if (f && sheet?.kind === 'add') openFood(f, sheet.meal);
  },
  entry: b => {
    const e = data.entries.find(x => x.id === b.dataset.id);
    if (e) openFood(entryFood(e, data.products, BASE), e.meal, e, e);
  },
  step: b => { if (sheet?.kind === 'food') { sheet.n = stepCount(sheet.n || 0, Number(b.dataset.v), isLoose(sheet.list[sheet.at]!)); showCount(); popPiece(sheet.n); } },
  pieces: b => { if (sheet?.kind === 'food') { sheet.n = Number(b.dataset.v); showCount(); popPiece(sheet.n); $('pcs').querySelector<HTMLElement>(`[data-v="${sheet.n}"]`)?.focus(); } },
  unit: b => {
    if (sheet?.kind !== 'food') return;
    const at = Number(b.dataset.i), now = amountOf(sheet);
    if (at === sheet.at) return;
    // Naar gram blijft de hoeveelheid gelijk; naar stuks begint bij één.
    sheet.n = isLoose(sheet.list[at]!) ? Math.round(now) || 100 : 1;
    sheet.at = at;
    const top = $('sb').scrollTop;
    $('sb').innerHTML = foodSheet(sheet.food, sheet, sheet.meal); $('sb').scrollTop = top;
    $('sb').querySelector<HTMLElement>(`[data-a=unit][data-i="${at}"]`)?.focus();
  },
  scan: () => open({ kind: 'scan', meal: sheet?.kind === 'add' ? sheet.meal : mealAt(new Date().getHours()) }),
  rescan: () => { if (sheet?.kind === 'scan') open({ kind: 'scan', meal: sheet.meal }); },
  again: b => { if (sheet?.kind === 'scan') void findCode(sheet, b.dataset.v!); },
  hand: b => { if (sheet?.kind === 'scan') byHand(sheet.meal, b.dataset.v!); },
  torch: async b => {
    try { await camera?.torch?.(!light); light = !light; b.textContent = light ? 'Lamp uit' : 'Lamp aan'; b.setAttribute('aria-pressed', String(light)); } catch { b.hidden = true; }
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
    const amount = amountOf(s), unit = s.list[s.at]!;
    if (!(amount > 0 && amount <= 10000)) { $(s.n > 0 && !(unit.grams > 0) ? 'pw' : 'am').focus(); return toast(`Vul een hoeveelheid in tussen 0 en 10.000 ${s.food.unit}.`); }
    const { entry, product } = plan({ ...s, amount, ...(isLoose(unit) ? { n: undefined } : { pn: unit.name }), day, products: data.products, now: Date.now() });
    const changes: Change[] = [{ kind: 'entries', put: entry }];
    if (product) changes.push({ kind: 'products', put: product });
    // Het venster ligt er nog voor, dus dit zie je niet verspringen; zo zie je het product landen.
    if (!s.old) scrollTo(0, 0);
    if (await commitToast(changes, s.old ? 'Aangepast.' : `${s.food.name} toegevoegd.`)) closeDlg();
  },
  rm: async () => {
    if (sheet?.kind === 'food' && sheet.old && await commitToast([{ kind: 'entries', del: sheet.old.id }], 'Verwijderd.')) closeDlg();
  },
  forget: async () => {
    if (sheet?.kind === 'form' && sheet.food.pid && await commitToast([{ kind: 'products', del: sheet.food.pid }], 'Verwijderd uit je producten.')) closeDlg();
  },
  copy: b => commitToast(copyMeal(data.entries, day, b.dataset.m as Meal, Date.now()).map(put => ({ kind: 'entries', put })),
    'Overgenomen.'),
  tab: b => { const to = b.dataset.v as typeof tab; if (to !== tab) { tab = to; render(); fade($(to)); } scrollTo(0, 0); },
  bon: () => open({ kind: 'bon' }),
  tipoff: () => { tipClosed = today(); try { localStorage.setItem(TIP, tipClosed); } catch { /* alleen voor nu onthouden */ } render(); },
  wizard: () => open({ kind: 'wizard', step: 0, draft: draftOf(data.plan, weightNow()) }),
  back: () => { if (sheet?.kind === 'wizard' && sheet.step) open({ ...sheet, step: sheet.step - 1 }); },
  'next-step': () => {
    if (sheet?.kind !== 'wizard') return;
    const step = STEPS[sheet.step]!, error = stepError(step, sheet.draft);
    if (error) return fail(error);
    if (step === 'overzicht') return usePlan(sheet.draft);
    open({ ...sheet, step: sheet.step + 1 });
    // De barcode van je plan wordt één keer streepje voor streepje geprint.
    if (STEPS[sheet.step] === 'overzicht') $('sb').querySelectorAll('.bc i').forEach((x, i) => play(x, [{ transform: 'scaleY(0)' }, { transform: 'none' }], 160, 60 + i * 6));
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
  burnrm: async () => { if (await commitToast([{ kind: 'burns', del: day }], 'Gewist.')) closeDlg(); },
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
  if (e.target === dlg) return closeDlg();
  const b = (e.target as Element).closest<HTMLElement>('[data-a]');
  if (!b || busy) return; // dubbel tikken mag niet twee keer opslaan
  busy = true;
  try { await ACTIONS[b.dataset.a!]?.(b); } finally { busy = false; }
});

const formText = (): FormText => {
  const v = (k: string) => $<HTMLInputElement>('f-' + k).value;
  return { name: v('name'), brand: v('brand'), unit: v('unit') as Unit, kcal: v('kcal'), p: v('p'), c: v('c'), f: v('f'), portion: v('portion'), pn: v('pn'), code: v('code') };
};
async function saveBurn(text: string): Promise<void> {
  const n = readBurn(text);
  if (Number.isNaN(n)) return fail(text.split('\n').filter(x => /\d/.test(x)).length > 1 ? 'Dit zijn meerdere getallen. Zet Group By op Day in je opdracht.' : 'Vul één getal in tussen 0 en 10.000.');
  if (await commitToast([{ kind: 'burns', put: { date: day, kcal: n, t: Date.now() } }], `${nf(n)} kcal verbrand opgeslagen.`)) closeDlg();
}
$('sb').addEventListener('submit', async e => {
  e.preventDefault();
  if (busy) return;
  busy = true;
  try {
    if (sheet?.kind === 'scan') {
      const code = $<HTMLInputElement>('ci').value.replace(/\s/g, '');
      if (!validCode(code)) return fail('Dit nummer klopt niet. Typ alle 8, 12 of 13 cijfers over.');
      void findCode(sheet, code);
    } else if (sheet?.kind === 'burn') await saveBurn($<HTMLInputElement>('bi').value);
    else if (sheet?.kind === 'weight') {
      const v = kg($<HTMLInputElement>('wk').value);
      if (!(v >= 35 && v <= 300)) return fail('Vul je gewicht in kilo in, tussen 35 en 300.');
      if (await commitToast([{ kind: 'weights', put: { date: today(), kg: v } }], 'Gewicht bijgewerkt.')) closeDlg();
    } else if (sheet?.kind === 'manual') {
      const g = readGoals({ kcal: gram('kcal'), p: gram('p'), c: gram('c'), f: gram('f') }, !!data.goals?.addBurn);
      if (typeof g === 'string') return fail(g);
      if (await commitToast([{ kind: 'goals', put: { id: 'goals', ...g } }], 'Je doelen zijn opgeslagen.')) closeDlg();
    }
  } finally { busy = false; }
  if (sheet?.kind !== 'form') return;
  const { back, food, meal } = sheet, r = readFood(formText(), back || food.src ? food as Food : undefined);
  if (typeof r === 'string') { $('ferr').textContent = r; $('ferr').hidden = false; $('ferr').scrollIntoView({ block: 'center' }); return; }
  if (!back) return open({ kind: 'food', food: r, meal, edited: true, ...startCount(r) });
  const was = back.list[back.at]!, count = startCount(r, isLoose(was) ? { amount: back.n } : undefined);
  if (isLoose(was)) { count.at = count.list.length - 1; count.n = back.n; }
  else if (!isLoose(count.list[0]!)) { count.at = Math.max(0, count.list.findIndex(p => p.name === was.name)); count.n = back.n; }
  open({ ...back, food: r, edited: true, ...count });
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
  if (sheet?.kind === 'food' && t.id === 'am') { sheet.n = num(t.value) || 0; showCount(true); }
  if (sheet?.kind === 'food' && t.id === 'pw') setWeight(num(t.value) || 0);
  if (sheet?.kind === 'scan') {
    $('ferr').hidden = true;
    // Wie typt, wil niet dat de camera ertussendoor iets anders opent.
    if (camera) { endScan(); scanSay('<p>De camera staat uit terwijl je typt.</p><button class="alt" data-a="rescan">Camera aan</button>'); }
  }
});
$('goals').addEventListener('change', e => {
  const t = e.target as HTMLInputElement;
  if (t.id === 'motion') setMotion(t.checked);
  if (t.id === 'addburn' && data.goals) void commitToast([{ kind: 'goals', put: { ...data.goals, id: 'goals', addBurn: t.checked } }], t.checked ? 'Verbrande kcal tellen nu mee.' : 'Verbrande kcal tellen niet meer mee.');
});
$('day').addEventListener('change', e => {
  const t = e.target as HTMLInputElement;
  if (t.id === 'date') { if (t.value) go(t.value); else t.value = day; }
});
$('sb').addEventListener('keydown', e => {
  if (e.key === 'Enter' && sheet?.kind === 'wizard' && (e.target as HTMLElement).matches('input')) { e.preventDefault(); $('sf').querySelector<HTMLElement>('.main')?.click(); }
  if (e.key === 'Enter' && ['am', 'pw'].includes((e.target as Element).id)) $('sf').querySelector<HTMLElement>('.main')?.click();
  if (e.key === 'Enter' && (e.target as Element).id === 'q') (e.target as HTMLElement).blur();
});
// Dit bericht komt iets later; intussen kan er al een nieuw venster open zijn.
dlg.addEventListener('close', () => { if (!dlg.open) { endScan(); sheet = null; } });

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
  if (document.hidden) { if (camera) { camera.stop(); camera = null; light = false; } return; }
  if (sheet?.kind === 'scan' && !sheet.code && !camera && !$('view').hidden) void startCam(sheet);
  if (today() !== lastToday) { if (day === lastToday && !sheet) day = today(); lastToday = today(); }
  void refresh();
});
void refresh();
void navigator.storage?.persist?.().catch(() => false);
if (import.meta.env.PROD && 'serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
