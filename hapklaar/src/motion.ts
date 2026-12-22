/** Beweging: uit te zetten in de app en altijd uit als de iPhone op "Verminder beweging" staat. */
const KEY = 'hapklaar:beweging', less = matchMedia('(prefers-reduced-motion: reduce)');
let on = ((): boolean => { try { return localStorage.getItem(KEY) !== 'uit'; } catch { return true; } })();

export const wantsMotion = (): boolean => on;
export const moving = (): boolean => on && !less.matches;
const apply = (): void => { document.documentElement.toggleAttribute('data-stil', !moving()); };
export function setMotion(v: boolean): void {
  on = v;
  try { localStorage.setItem(KEY, v ? 'aan' : 'uit'); } catch { /* alleen voor nu onthouden */ }
  apply();
}
less.addEventListener('change', apply);
apply();

export function play(el: Element | null | undefined, frames: Keyframe[], duration: number, delay = 0, easing = 'cubic-bezier(.2,.8,.3,1)'): Animation | undefined {
  return el && moving() ? el.animate(frames, { duration, delay, easing, fill: 'backwards' }) : undefined;
}
export const fade = (el: Element | null, ms = 160): void => { play(el, [{ opacity: 0 }, { opacity: 1 }], ms); };
export const pop = (el: Element | null | undefined): void => { play(el, [{ transform: 'scale(1)' }, { transform: 'scale(1.22)' }, { transform: 'scale(1)' }], 200); };

/** Laat een getal oplopen. De eindwaarde staat al in de pagina en komt er altijd weer te staan. */
export function countUp(el: Element | null | undefined, from: number, to: number, show: (n: number) => string, duration: number, delay: number): void {
  if (!el || !moving() || from === to) return;
  const start = performance.now() + delay;
  el.textContent = show(from);
  const tick = (now: number): void => {
    if (!el.isConnected) return;
    const q = moving() ? Math.min(1, Math.max(0, (now - start) / duration)) : 1;
    el.textContent = show(from + (to - from) * (1 - (1 - q) ** 3));
    if (q < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
