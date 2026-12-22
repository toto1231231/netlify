import { total } from './calc';
import { dayName, parse } from './dates';
import { MEALS, onDay } from './diary';
import { nf } from './numbers';
import type { Data } from './store';
import type { Entry } from './types';
import { amountText, h, MACROS } from './views';

const line = (e: Entry): string => `<tr><td>${h(e.name)}<small>${amountText(e)}</small></td><td class="num">${nf(total([e]).kcal)}</td></tr>`;
/** Eén feitelijke zin, zonder oordeel. */
export function fact(list: Entry[], when: string): string {
  const n = new Set(list.map(e => `${e.name}\n${e.brand}`)).size;
  return `Je at ${when} ${n === 1 ? 'één product' : `${n} verschillende producten`}.`;
}
/** De dag als kassabon. */
export function receiptView(data: Data, day: string): string {
  const all = onDay(data.entries, day), sum = total(all), name = dayName(day).toLowerCase();
  return `<div class="slot"><div class="bon"><h3>Hapklaar</h3><p class="ctr">${parse(day).toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
  <table>${MEALS.map(([m, label]) => {
    const list = onDay(data.entries, day, m);
    return list.length ? `<tbody><tr><th scope="rowgroup">${label}</th><th class="num">${nf(total(list).kcal)}</th></tr>${list.map(line).join('')}</tbody>` : '';
  }).join('')}</table>
  <div class="tot"><span>Totaal</span><strong class="num">${nf(sum.kcal)}</strong><span>kcal</span></div>
  <dl>${MACROS.map(([k, n]) => `<div><dt>${n}</dt><dd class="num">${nf(sum[k])} g</dd></div>`).join('')}</dl>
  <p class="ctr">${fact(all, name === 'vandaag' || name === 'gisteren' ? name : 'op deze dag')}</p></div></div>`;
}
