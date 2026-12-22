import { artOf, artSvg } from './art';
import { MEALS, onDay } from './diary';
import { play } from './motion';
import { nf } from './numbers';
import type { Data } from './store';
import type { Entry } from './types';
import { countText, drawn, kindOf } from './units';

const esc = (s: string): string => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

/** De tekening bij een product of invoer. */
export function artFor(f: { name: string; unit: 'g' | 'ml'; kind?: string; pid?: string }, products: Data['products'] = [], cls = ''): string {
  const kind = f.kind ?? (f.pid ? products.find(x => x.id === f.pid)?.kind : undefined) ?? kindOf(f.name, [], f.unit);
  return artSvg(artOf(f.name, f.unit, kind), cls);
}
function piece(e: Entry, products: Data['products']): string {
  const { count, half } = drawn(e.n, e.pn);
  const label = `${e.name}, ${e.pn && e.n ? countText(e.n, e.pn) : `${nf(e.amount, 1)} ${e.unit}`}`;
  return `<button class="bi" data-a="entry" data-id="${esc(e.id)}" aria-label="${esc(label)}">${Array.from({ length: count }, (_, i) => artFor(e, products, half && i === count - 1 ? ' half' : '')).join('')}</button>`;
}
/** De kassaband: alles wat je op een dag at, met een beurtbalkje voor elke maaltijd. */
export function beltView(data: Data, day: string): string {
  const track = MEALS.map(([m, label]) => {
    const list = onDay(data.entries, day, m);
    return list.length ? `<span class="beurt">${label}</span>${list.map(e => piece(e, data.products)).join('')}` : '';
  }).join('');
  return `<div id="bw"><div id="belt" role="group" aria-label="Op de band"><div class="track">${track || '<button class="leeg" data-a="add">Leg je eerste product op de band</button>'}</div></div></div>`;
}

export interface Snap { scroll: number; items: Map<string, { x: number; html: string; node: HTMLElement }> }
const belt = (): HTMLElement | null => document.getElementById('belt');
const things = (): HTMLElement[] => [...document.querySelectorAll<HTMLElement>('#belt .bi')];

/** Onthoudt waar alles lag, vlak voordat het scherm opnieuw wordt opgebouwd. */
export function snap(): Snap | null {
  const b = belt();
  return b && { scroll: b.scrollLeft, items: new Map(things().map(n => [n.dataset.id!, { x: n.getBoundingClientRect().left, html: n.innerHTML, node: n }])) };
}
/** Speelt af wat er veranderde: erbij valt op de band, weg schuift eraf, de rest sluit aan. */
export function rollBelt(before: Snap, delay: number): void {
  const b = belt();
  if (!b) return;
  const now = things(), added = now.filter(n => !before.items.has(n.dataset.id!));
  b.scrollLeft = before.scroll;
  if (added[0]) {
    const a = added[0], x = a.offsetLeft, seen = x >= b.scrollLeft + 24 && x + a.offsetWidth <= b.scrollLeft + b.clientWidth - 16;
    if (!seen) b.scrollLeft = x + a.offsetWidth / 2 - b.clientWidth / 2;
  }
  for (const n of now) {
    const old = before.items.get(n.dataset.id!);
    if (!old) { play(n, [{ transform: 'translateY(-76px) rotate(-7deg)' }, { transform: 'none', offset: 0.6 }, { transform: 'translateY(-7px)', offset: 0.78 }, { transform: 'none' }], 300, delay, 'ease-in'); continue; }
    const dx = old.x - n.getBoundingClientRect().left;
    if (Math.abs(dx) > 1 && Math.abs(dx) < 900) play(n, [{ transform: `translateX(${dx}px)` }, { transform: 'none' }], 280, delay);
    else if (old.html !== n.innerHTML) play(n, [{ transform: 'none' }, { transform: 'translateY(-8px)' }, { transform: 'none' }], 220, delay);
  }
  const box = b.parentElement!, left = box.getBoundingClientRect().left, ids = new Set(now.map(n => n.dataset.id));
  for (const [id, old] of before.items) {
    if (ids.has(id) || old.x < left - 200 || old.x > left + box.clientWidth) continue;
    const ghost = old.node;
    ghost.classList.add('weg'); ghost.setAttribute('aria-hidden', 'true'); ghost.removeAttribute('data-a'); ghost.style.left = `${old.x - left}px`;
    box.append(ghost);
    const a = play(ghost, [{ transform: 'none', opacity: 1 }, { transform: 'translateX(-90px) rotate(-10deg)', opacity: 0 }], 240, delay, 'ease-in');
    if (a) a.onfinish = a.oncancel = () => ghost.remove(); else ghost.remove();
  }
}
/** Een andere dag: de band rolt die kant op. */
export const turnBelt = (dir: number): void => { play(document.querySelector('#belt .track'), [{ transform: `translateX(${dir * 100}vw)` }, { transform: 'none' }], 320); };
