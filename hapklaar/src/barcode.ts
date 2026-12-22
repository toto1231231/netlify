/** Klopt het controlecijfer? Geldt voor EAN-8, UPC-A (12) en EAN-13. */
export function validCode(code: string): boolean {
  if (!/^(\d{8}|\d{12}|\d{13})$/.test(code)) return false;
  const d = [...code].map(Number), check = d.pop();
  const sum = d.reverse().reduce((s, n, i) => s + n * (i % 2 ? 1 : 3), 0);
  return (10 - sum % 10) % 10 === check;
}
/** UPC-A is een EAN-13 zonder de nul vooraan; zo krijgt elk product maar één nummer. */
export const normalize = (code: string): string => code.length === 12 ? '0' + code : code;

/** Nummers die met 2 beginnen geeft een winkel zelf uit, vaak voor vers brood of kaas. */
export const isStoreCode = (code: string): boolean => code.length === 13 && code[0] === '2';

const L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'];
const invert = (s: string) => s.replace(/./g, c => c === '0' ? '1' : '0');
const R = L.map(invert), G = R.map(s => [...s].reverse().join(''));
const FIRST = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];

/** De echte streepjes bij een EAN-8 of EAN-13: '1' is zwart. */
export function modules(code: string): string {
  const c = normalize(code), n = [...c].map(Number), half = c.length === 8 ? 4 : 6;
  const body = c.length === 8 ? n : n.slice(1), sides = c.length === 8 ? 'LLLL' : FIRST[n[0]!]!;
  const left = body.slice(0, half).map((d, i) => (sides[i] === 'L' ? L : G)[d]).join('');
  return `101${left}01010${body.slice(half).map(d => R[d]).join('')}101`;
}
