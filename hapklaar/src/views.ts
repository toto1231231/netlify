import { barSplit, budget, DEFAULT_GOALS, isOdd, portionOf, total } from './calc';
import { dayName, shift } from './dates';
import { MEALS, onDay } from './diary';
import { nf, toInput } from './numbers';
import type { Data } from './store';
import { tipFor } from './tips';
import type { Food, Macros, Meal } from './types';

export const h = (s: unknown): string => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const icon = (d: string): string => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const PLUS = icon('M12 5v14M5 12h14');
export const MACROS: [keyof Macros & ('p' | 'c' | 'f'), string][] = [['p', 'Eiwit'], ['c', 'Koolhydraten'], ['f', 'Vet']];
export const STRIPES = [...'312413221431123214122341132142131224113241213422131412321431'].map(Number);

/** Eigen icoontjes: een halter, een korenaar en een druppel. */
const GLYPH = { p: 'M9 12h6M6.500 7v10M3.500 9.500v5M17.500 7v10M20.500 9.500v5', c: 'M12 21V8M12 12c-4 0-5-2-5-4 3 0 5 1 5 4zM12 12c4 0 5-2 5-4-3 0-5 1-5 4zM12 17c-4 0-5-2-5-4 3 0 5 1 5 4zM12 17c4 0 5-2 5-4-3 0-5 1-5 4zM12 8c-1.500-2-1.500-3.500 0-5 1.500 1.500 1.500 3 0 5z', f: 'M12 3c3.500 4.500 6 7.500 6 11a6 6 0 0 1-12 0c0-3.500 2.500-6.500 6-11zM10 14h.01M14 14h.01M12 17h.01' };
const FLAME = 'M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-4 2.500-5 .3 1.600 1 2.400 2 3C10.500 9 10 6 12 3z';

export function dayView(data: Data, day: string, showTip = false): string {
  const goals = data.goals ?? DEFAULT_GOALS, list = onDay(data.entries, day), sum = total(list);
  const burned = data.burns.find(b => b.date === day)?.kcal, max = budget(goals, burned), left = Math.round(max - sum.kcal);
  const bars = barSplit(sum, max, STRIPES.length);
  const color = (i: number) => i < bars.p ? 'p' : i < bars.p + bars.c ? 'c' : i < bars.p + bars.c + bars.f ? 'f' : '';
  const name = dayName(day);

  return `<div id="hero">
    <div id="dn"><button data-a="prev" aria-label="Vorige dag">${icon('M15 5l-7 7 7 7')}</button><div class="pick"><h1>${h(name[0]!.toUpperCase() + name.slice(1))}</h1>${icon('M7 10l5 5 5-5')}<input type="date" id="date" aria-label="Kies een dag" value="${day}"></div><button data-a="next" aria-label="Volgende dag">${icon('M9 5l7 7-7 7')}</button></div>
    <div class="card kc"><p>${left < 0 ? '' : 'Je kunt nog '}<strong>${nf(Math.abs(left))}</strong> ${left < 0 ? 'kcal boven je doel' : 'kcal eten'}</p>
      <div id="bars" role="img" aria-label="${nf(sum.kcal)} van ${nf(max)} kcal gegeten">${STRIPES.map((w, i) => `<i style="flex:${w}" class="${color(i)}"></i>`).join('')}</div>
      <div class="under num"><span id="eaten">${nf(sum.kcal)} kcal gegeten</span><span class="mute">Doel: ${nf(goals.kcal)}${max > goals.kcal ? ` + <b class="brn">${nf(max - goals.kcal)}</b>` : ''}</span></div>
      <button id="burn" data-a="burn">${icon(FLAME)}${burned == null ? 'Verbrande kcal toevoegen' : `${nf(burned)} kcal verbrand`}</button></div>
    <div class="rings">${MACROS.map(([k, label]) => ring(k, label, sum[k], goals[k])).join('')}</div>
  </div>
  <div id="list">
    ${data.goals ? '' : '<p class="note small">Dit zijn voorbeelddoelen. <button class="link" data-a="wizard"><b>Maak je eigen plan</b></button></p>'}
    ${showTip ? `<aside class="tip"><button data-a="tipoff" aria-label="Tip sluiten">${icon('M7 7l10 10M17 7L7 17')}</button><p class="acc small"><b>Tip van de dag</b></p><h2>${tipFor(day)[0]}</h2><p class="mute">${tipFor(day)[1]}</p></aside>` : ''}
    ${MEALS.map(([m, label]) => mealCard(data, day, m, label)).join('')}
  </div>`;
}

function ring(k: 'p' | 'c' | 'f', label: string, eaten: number, goal: number): string {
  const q = eaten / (goal || 1), left = Math.round(goal - eaten);
  return `<div class="card"><span class="ml" style="--k:var(--${k})">${label}${icon(GLYPH[k])}</span><svg viewBox="0 0 76 76" aria-hidden="true"><g fill="none" stroke-width="7" transform="rotate(-90 38 38)"><circle cx="38" cy="38" r="33" stroke="var(--off)"/>${q > 0 ? `<circle cx="38" cy="38" r="33" stroke="var(--${k})" stroke-linecap="round" pathLength="100" stroke-dasharray="${Math.min(100, q * 100)} 200"/>` : ''}</g><text x="38" y="44" fill="var(--${k})">${nf(q * 100)}%</text></svg><b class="num">${nf(Math.abs(left))}</b> <small class="mute">g ${left < 0 ? 'erboven' : 'over'}</small></div>`;
}

function mealCard(data: Data, day: string, m: Meal, label: string): string {
  const list = onDay(data.entries, day, m), before = list.length ? [] : onDay(data.entries, shift(day, -1), m);
  const same = dayName(day) === 'Vandaag' ? 'Zelfde als gisteren' : 'Zelfde als de dag ervoor';
  return `<section class="card meal"><div class="row sp"><h2>${label}</h2><span class="row"><b class="num">${list.length ? `${nf(total(list).kcal)} kcal` : ''}</b><button class="add" data-a="add" data-m="${m}" aria-label="Toevoegen aan ${label.toLowerCase()}">${PLUS}</button></span></div>
  ${list.map(e => `<button class="it" data-a="entry" data-id="${h(e.id)}"><div><b>${h(e.name)}</b><span class="small mute">${nf(e.amount, 1)} ${e.unit}${e.brand ? ` · ${h(e.brand)}` : ''}</span></div><em class="num">${nf(portionOf(e, e.amount).kcal)}</em></button>`).join('')}
  ${before.length ? `<button class="link small mute" data-a="copy" data-m="${m}">${same} (${nf(total(before).kcal)} kcal)</button>` : ''}</section>`;
}

export const foodRow = (f: Food, i: number): string =>
  `<button class="it" data-a="pick" data-i="${i}"><div><b>${h(f.name)}</b><span class="small mute">${f.brand ? `${h(f.brand)} · ` : ''}${nf(f.kcal)} kcal · ${nf(f.p, 1)} g eiwit per 100 ${f.unit}</span></div>${PLUS}</button>`;

export const sumView = (f: Food, amount: number): string => {
  const v = portionOf(f, amount);
  return `<p><strong class="num">${nf(v.kcal)}</strong> kcal</p><div class="mac">${MACROS.map(([k, n]) => `<div><small>${n}</small><b class="num" style="color:var(--${k})">${nf(v[k], 1)} g</b></div>`).join('')}</div>`;
};

export function foodSheet(f: Food, amount: number, meal: Meal): string {
  const portion = f.pn || 'portie', chips: [number, string][] = [];
  if (f.lastAmount) chips.push([f.lastAmount, 'vorige keer']);
  if (f.portion) chips.push([f.portion, portion], [f.portion * 2, `2 × ${portion}`]);
  chips.push([100, '']);
  const unique = chips.filter((c, i) => chips.findIndex(x => x[0] === c[0]) === i);
  return `${f.brand ? `<p class="mute">${h(f.brand)}</p>` : ''}<div class="tag" id="calc">${sumView(f, amount)}</div>
  <label for="am"><b>Hoeveel ${f.unit === 'ml' ? 'milliliter' : 'gram'}?</b></label><input id="am" inputmode="decimal" autocomplete="off" value="${toInput(amount)}">
  <div class="chips">${unique.map(([a, n]) => `<button data-a="amt" data-v="${a}">${n ? `${h(n)} · ` : ''}${nf(a, 1)} ${f.unit}</button>`).join('')}</div>
  <b>Bij</b><div class="chips">${MEALS.map(([m, n]) => `<button data-a="meal" data-m="${m}" aria-pressed="${m === meal}">${n}</button>`).join('')}</div>
  <p class="small mute">${f.src === 'base' ? 'Gemiddelde waarden, ongeveer.' : ''}${isOdd(f) ? ' <b>Let op: calorieën en macro\'s passen niet goed bij elkaar.</b>' : ''}</p>
  <button class="link" data-a="edit">Waarden aanpassen</button>`;
}

export function formSheet(f: Partial<Food>, forget: boolean): string {
  const v = (k: 'kcal' | 'p' | 'c' | 'f' | 'portion') => f[k] == null || (k === 'portion' && !f[k]) ? '' : toInput(f[k]);
  return `<form id="ff" novalidate>
  <div class="fields one"><label>Naam<input id="f-name" autocomplete="off" value="${h(f.name)}"></label><label>Merk (mag leeg)<input id="f-brand" autocomplete="off" value="${h(f.brand)}"></label></div>
  <div class="row"><label for="f-unit"><b>Waarden per 100</b></label><select id="f-unit"><option value="g">gram</option><option value="ml"${f.unit === 'ml' ? ' selected' : ''}>ml</option></select></div>
  <div class="fields">${([['kcal', 'Calorieën (kcal)'], ['p', 'Eiwit (g)'], ['c', 'Koolhydraten (g)'], ['f', 'Vet (g)'], ['portion', 'Portie (g of ml, mag leeg)']] as const).map(([k, n]) => `<label>${n}<input id="f-${k}" inputmode="decimal" autocomplete="off" value="${v(k)}"></label>`).join('')}</div>
  <p id="ferr" class="err" role="alert" hidden></p>
  ${forget ? '<button type="button" class="link mute" data-a="forget">Verwijder uit mijn producten</button>' : ''}</form>`;
}
