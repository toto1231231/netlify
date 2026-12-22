import { artFor, beltView } from './belt';
import { modules } from './barcode';
import { barSplit, budget, DEFAULT_GOALS, isOdd, portionOf, total } from './calc';
import { dayName, shift } from './dates';
import { MEALS, onDay } from './diary';
import { nf, toInput } from './numbers';
import type { Data } from './store';
import { tipFor } from './tips';
import type { Entry, Food, Macros, Meal } from './types';
import { amountOf, countText, isLoose, PORTION_NAMES, shapeOf, type Count } from './units';

export const h = (s: unknown): string => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const icon = (d: string): string => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const PLUS = icon('M12 5v14M5 12h14'), MINUS = icon('M5 12h14');
export const SCAN = icon('M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M8 9v6M12 9v6M16 9v6');
const cap = (s: string): string => s[0]!.toUpperCase() + s.slice(1);
export const MACROS: [keyof Macros & ('p' | 'c' | 'f'), string][] = [['p', 'Eiwit'], ['c', 'Koolhydraten'], ['f', 'Vet']];
export const STRIPES = [...'312413221431123214122341132142131224113241213422131412321431'].map(Number);

/** Eigen icoontjes: een halter, een korenaar en een druppel. */
const GLYPH = { p: 'M9 12h6M6.500 7v10M3.500 9.500v5M17.500 7v10M20.500 9.500v5', c: 'M12 21V8M12 12c-4 0-5-2-5-4 3 0 5 1 5 4zM12 12c4 0 5-2 5-4-3 0-5 1-5 4zM12 17c-4 0-5-2-5-4 3 0 5 1 5 4zM12 17c4 0 5-2 5-4-3 0-5 1-5 4zM12 8c-1.500-2-1.500-3.500 0-5 1.500 1.500 1.500 3 0 5z', f: 'M12 3c3.500 4.500 6 7.500 6 11a6 6 0 0 1-12 0c0-3.500 2.500-6.500 6-11zM10 14h.01M14 14h.01M12 17h.01' };
const FLAME = 'M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-4 2.500-5 .3 1.600 1 2.400 2 3C10.500 9 10 6 12 3z';

/** De dag als barcode: links van het midden staat wat je at, rechts wat er over is. Het midden is de helft van je doel. */
function dayBars(eaten: Macros, max: number, before: number): string {
  const n = STRIPES.length, b = barSplit(eaten, max, n), filled = b.p + b.c + b.f, guard = '<b></b><b></b>';
  const stripe = (w: number, i: number) => `<i style="flex:${w}" class="${i < b.p ? 'p' : i < b.p + b.c ? 'c' : i < filled ? 'f' : ''}${i >= before && i < filled ? ' new' : ''}"></i>`;
  const all = STRIPES.map(stripe);
  return `<div id="bars" role="img" aria-label="${nf(eaten.kcal)} van ${nf(max)} kcal gegeten">${guard}${all.slice(0, n / 2).join('')}${guard}${all.slice(n / 2).join('')}${guard}</div>`;
}
/** Hoeveel streepjes er gevuld zijn; nieuwe streepjes komen zichtbaar binnen. */
export function filledBars(data: Data, day: string): number {
  const b = barSplit(total(onDay(data.entries, day)), budget(data.goals ?? DEFAULT_GOALS, data.burns.find(x => x.date === day)?.kcal), STRIPES.length);
  return b.p + b.c + b.f;
}

export function dayView(data: Data, day: string, showTip = false, before = Infinity): string {
  const goals = data.goals ?? DEFAULT_GOALS, list = onDay(data.entries, day), sum = total(list);
  const burned = data.burns.find(b => b.date === day)?.kcal, max = budget(goals, burned), left = Math.round(max - sum.kcal);

  return `<div id="hero">
    <header id="dn"><button data-a="prev" aria-label="Vorige dag">${icon('M15 5l-7 7 7 7')}</button><div class="pick"><h1>${h(cap(dayName(day)))}</h1>${icon('M7 10l5 5 5-5')}<input type="date" id="date" aria-label="Kies een dag" value="${day}"></div><button data-a="next" aria-label="Volgende dag">${icon('M9 5l7 7-7 7')}</button><button id="scan" data-a="scan" aria-label="Scan een barcode">${SCAN}</button></header>
    ${beltView(data, day)}
    <div class="kc">${dayBars(sum, max, before)}
      <div class="digits"><p><strong class="num">${nf(sum.kcal)}</strong> gegeten</p><p><strong class="num">${nf(Math.abs(left))}</strong> ${left < 0 ? 'erboven' : 'over'}</p></div>
      <div class="under"><button id="burn" data-a="burn">${icon(FLAME)}${burned == null ? 'Verbrande kcal toevoegen' : `${nf(burned)} kcal verbrand`}</button><span class="mute num">Doel ${nf(goals.kcal)}${max > goals.kcal ? ` + <b class="brn">${nf(max - goals.kcal)}</b>` : ''} kcal</span></div></div>
    <div class="rings">${MACROS.map(([k, label]) => ring(k, label, sum[k], goals[k])).join('')}</div>
    ${data.goals ? '' : '<p class="note small">Dit zijn voorbeelddoelen. <button class="link" data-a="wizard"><b>Maak je eigen plan</b></button></p>'}
  </div>
  <div id="list">
    ${MEALS.map(([m, label]) => mealCard(data, day, m, label)).join('')}
    ${list.length ? '<button class="alt" data-a="bon" id="bonb">Bekijk je bon</button>' : ''}
    ${showTip ? `<aside class="tip"><button data-a="tipoff" aria-label="Tip sluiten">${icon('M7 7l10 10M17 7L7 17')}</button><h2>Tip: ${tipFor(day)[0]!.replace(/^./, c => c.toLowerCase())}</h2><p class="mute">${tipFor(day)[1]}</p></aside>` : ''}
  </div>`;
}

function ring(k: 'p' | 'c' | 'f', label: string, eaten: number, goal: number): string {
  const q = eaten / (goal || 1), left = Math.round(goal - eaten);
  return `<div><svg viewBox="0 0 76 76" aria-hidden="true"><g fill="none" stroke-width="7" transform="rotate(-90 38 38)"><circle cx="38" cy="38" r="33" stroke="var(--off)"/>${q > 0 ? `<circle cx="38" cy="38" r="33" stroke="var(--${k})" stroke-linecap="round" pathLength="100" stroke-dasharray="${Math.min(100, q * 100)} 200"/>` : ''}</g><text x="38" y="46" fill="var(--${k})">${nf(q * 100)}%</text></svg><span class="ml" style="--k:var(--${k})">${icon(GLYPH[k])}${label}</span><span class="num"><b>${nf(Math.abs(left))} g</b> <span class="mute">${left < 0 ? 'erboven' : 'over'}</span></span></div>`;
}

/** "2 sneetjes, 70 g" of gewoon "70 g". */
export const amountText = (e: Entry): string => `${e.pn && e.n ? `${h(countText(e.n, e.pn))}, ` : ''}${nf(e.amount, 1)} ${e.unit}`;

function mealCard(data: Data, day: string, m: Meal, label: string): string {
  const list = onDay(data.entries, day, m), before = list.length ? [] : onDay(data.entries, shift(day, -1), m);
  const same = dayName(day) === 'Vandaag' ? 'Zelfde als gisteren' : 'Zelfde als de dag ervoor';
  return `<section class="meal"><div class="row sp"><h2>${label}${list.length ? ` <span class="num">${nf(total(list).kcal)} kcal</span>` : ''}</h2><button class="add" data-a="add" data-m="${m}" aria-label="Toevoegen aan ${label.toLowerCase()}">${PLUS}</button></div>
  ${list.map(e => `<button class="it" data-a="entry" data-id="${h(e.id)}">${artFor(e, data.products)}<div><b>${h(e.name)}</b><span class="small mute">${amountText(e)}</span></div><em class="num">${nf(portionOf(e, e.amount).kcal)}</em></button>`).join('')}
  ${before.length ? `<button class="link small mute" data-a="copy" data-m="${m}">${same} (${nf(total(before).kcal)} kcal)</button>` : ''}</section>`;
}

export const foodRow = (f: Food, i: number): string =>
  `<button class="it" data-a="pick" data-i="${i}">${artFor(f)}<div><b>${h(f.name)}</b><span class="small mute">${f.brand ? `${h(f.brand)}, ` : ''}${nf(f.kcal)} kcal per 100 ${f.unit}</span></div>${PLUS}</button>`;

/** De streepjes van een product, precies zoals op het pakje. */
export function codeSvg(code: string): string {
  const bits = modules(code), groups = code.length === 13 ? [code[0], code.slice(1, 7), code.slice(7)] : [code.slice(0, 4), code.slice(4)];
  const bars = [...bits.matchAll(/1+/g)].map(m => `M${m.index} 0h${m[0].length}v40h-${m[0].length}z`).join('');
  return `<span class="code"><svg viewBox="0 0 ${bits.length} 40" preserveAspectRatio="none" shape-rendering="crispEdges" aria-hidden="true"><path d="${bars}"/></svg><small class="num">${groups.map(g => `<span>${g}</span>`).join('')}</small></span>`;
}

/** Het weeg-etiket: rekent mee terwijl je telt. */
export function labelView(f: Food, c: Count): string {
  const p = c.list[c.at]!, amount = amountOf(c), ok = amount > 0, v = portionOf(f, ok ? amount : 0);
  return `<div class="lt"><div><h3>${h(f.name)}</h3>${f.brand ? `<p>${h(f.brand)}</p>` : ''}</div>${f.code ? codeSvg(f.code) : ''}</div>
  <div class="lk"><p><strong class="num">${nf(v.kcal)}</strong> kcal</p>${artFor(f)}<p class="num">${ok ? `${isLoose(p) ? '' : `${h(countText(c.n, p.name))}<br>`}<b>${nf(amount, 1)} ${f.unit}</b>` : ''}</p></div>
  <div class="mac">${MACROS.map(([k, n]) => `<div style="--k:var(--${k})">${n}<b class="num">${nf(v[k], 1)} g</b></div>`).join('')}</div>`;
}

const PATH = {
  snee: 'M9 17c-5-2-5-11 4-11h14c9 0 9 9 4 11v14a3 3 0 0 1-3 3H12a3 3 0 0 1-3-3z',
  rond: 'M20 5a15 15 0 1 0 0 30 15 15 0 0 0 0-30z',
  plak: 'M6 8h28v24H6zM15 13a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7zM25 22a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z',
  glas: 'M10 5h20l-3 30H13z', kom: 'M4 15h32c0 11-7 18-16 18S4 26 4 15z', blok: 'M6 11h28v18H6z',
};
const SHOWN = 6;
/** Zes stuks om aan te tikken: tik op de derde snee en je hebt er drie. */
export function piecesView(c: Count): string {
  const p = c.list[c.at]!;
  if (isLoose(p) || p.name === 'verpakking') return '';
  const d = PATH[shapeOf(p.name)];
  return `<div class="pcs" role="group" aria-label="Tik op het aantal">${Array.from({ length: SHOWN }, (_, i) => {
    const part = Math.min(1, Math.max(0, c.n - i));
    return `<button data-a="pieces" data-v="${i + 1}" aria-pressed="${c.n === i + 1}" aria-label="${h(countText(i + 1, p.name))}"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="${d}"/>${part ? `<path class="on" d="${d}"${part < 1 ? ' style="clip-path:inset(0 50% 0 0)"' : ''}/>` : ''}</svg></button>`;
  }).join('')}</div>`;
}
const FROM = { pakje: 'Dit staat op het pakje.', schatting: 'Dit is een schatting. Weeg één keer en vul het hier in, dan onthoudt de app het.', eigen: 'Dit heb je zelf ingevuld.' };
export const fromText = (c: Count): string => FROM[c.list[c.at]!.from];
/** Alleen het gewicht van een stuk is aan te passen, niet dat van de hele verpakking. */
const canWeigh = (c: Count): boolean => { const p = c.list[c.at]!; return !isLoose(p) && p.name !== 'verpakking' && (c.at === 0 || p.from === 'schatting'); };

export function foodSheet(f: Food, c: Count, meal: Meal): string {
  const p = c.list[c.at]!, loose = isLoose(p);
  return `<div class="label" id="calc">${labelView(f, c)}</div>
  ${c.list.length > 1 ? `<div class="chips seg" role="group" aria-label="Tel in">${c.list.map((x, i) => `<button data-a="unit" data-i="${i}" aria-pressed="${i === c.at}">${x.name === 'ml' ? 'Milliliter' : h(cap(x.name))}${isLoose(x) ? '' : ` <span class="num">${nf(x.grams, 1)} ${f.unit}</span>`}</button>`).join('')}</div>` : ''}
  <div class="count"><button data-a="step" data-v="-1" aria-label="Minder">${MINUS}</button><input id="am" aria-label="Aantal ${loose ? f.unit === 'ml' ? 'milliliter' : 'gram' : h(countText(2, p.name).replace(/^2 (× )?/, ''))}" inputmode="decimal" autocomplete="off" value="${toInput(c.n)}"><button data-a="step" data-v="1" aria-label="Meer">${PLUS}</button></div>
  <div id="pcs">${piecesView(c)}</div>
  ${canWeigh(c) ? `<div class="weigh"><label for="pw">${p.name.startsWith('voor') ? 'Beleg voor 1 snee weegt' : `1 ${h(p.name)} ${f.unit === 'ml' ? 'is' : 'weegt'}`}</label><input id="pw" inputmode="decimal" autocomplete="off" aria-describedby="pf" value="${toInput(p.grams)}"><span>${f.unit}</span></div><p id="pf" class="small mute">${fromText(c)}</p>` : loose ? '' : `<p class="small mute">${fromText(c)}</p>`}
  <h3 id="mh">Maaltijd</h3><div class="chips" role="group" aria-labelledby="mh">${MEALS.map(([m, n]) => `<button data-a="meal" data-m="${m}" aria-pressed="${m === meal}">${n}</button>`).join('')}</div>
  ${isOdd(f) ? '<p class="note small">De calorieën en macro’s passen niet goed bij elkaar. Vergelijk ze met het pakje.</p>' : ''}
  <p class="small mute src">${f.src === 'base' ? 'Gemiddelde waarden, ongeveer.' : f.url ? `Gegevens van <a href="${h(f.url)}" target="_blank" rel="noopener noreferrer">Open Food Facts</a>, ingevuld door vrijwilligers.` : ''}</p>
  <button class="link" data-a="edit">Waarden aanpassen</button>`;
}

export function formSheet(f: Partial<Food>, forget: boolean, why = ''): string {
  const v = (k: 'kcal' | 'p' | 'c' | 'f' | 'portion') => f[k] == null || (k === 'portion' && !f[k]) ? '' : toInput(f[k]);
  const pn = f.pn || 'portie', names = PORTION_NAMES.includes(pn) ? PORTION_NAMES : [pn, ...PORTION_NAMES];
  return `<form id="ff" novalidate>${why ? `<p class="note">${h(why)}</p>` : ''}
  <div class="fields one"><label>Naam<input id="f-name" autocomplete="off" value="${h(f.name)}"></label><label>Merk (mag leeg)<input id="f-brand" autocomplete="off" value="${h(f.brand)}"></label></div>
  <div class="row"><label for="f-unit"><b>Waarden per 100</b></label><select id="f-unit"><option value="g">gram</option><option value="ml"${f.unit === 'ml' ? ' selected' : ''}>ml</option></select></div>
  <div class="fields">${([['kcal', 'Calorieën (kcal)'], ['p', 'Eiwit (g)'], ['c', 'Koolhydraten (g)'], ['f', 'Vet (g)']] as const).map(([k, n]) => `<label>${n}<input id="f-${k}" inputmode="decimal" autocomplete="off" value="${v(k)}"></label>`).join('')}</div>
  <p><b>Tellen in stuks</b> <span class="mute">(mag leeg)</span></p>
  <div class="fields"><label>Tel per<select id="f-pn">${names.map(n => `<option value="${h(n)}"${n === pn ? ' selected' : ''}>${h(n)}</option>`).join('')}</select></label><label>Gewicht (g of ml)<input id="f-portion" inputmode="decimal" autocomplete="off" value="${v('portion')}"></label></div>
  <div class="fields one"><label>Barcodenummer (mag leeg)<input id="f-code" inputmode="numeric" autocomplete="off" value="${h(f.code)}"></label></div>
  <p id="ferr" class="err" role="alert" hidden></p>
  ${forget ? '<button type="button" class="link mute" data-a="forget">Verwijder uit mijn producten</button>' : ''}</form>`;
}

/* ---------- scanner ---------- */
export const scanSheet = (): string => `<div id="view"><video id="cam" playsinline muted aria-label="Camerabeeld"></video><div id="aim"><i></i><i></i></div></div>
  <div id="scm" role="status"></div>
  <form id="cf" novalidate><label for="ci">Of typ het nummer onder de streepjes</label><div class="row"><input id="ci" inputmode="numeric" autocomplete="off" placeholder="8 710482 533614"><button class="alt" type="submit">Zoek op</button></div><p id="ferr" class="err" role="alert" hidden></p></form>`;
