/** Haalt één dagtotaal uit getypte of geplakte tekst, zoals "412", "412,7 kcal" of "1.234,5". Anders NaN. */
export function readBurn(text: string): number {
  const lines = text.split(/\n/).filter(x => /\d/.test(x));
  if (lines.length !== 1) return NaN;
  const found = lines[0]!.replace(/\s/g, '').match(/\d[\d.,]*/g) ?? [];
  if (found.length !== 1) return NaN;
  const t = found[0]!.replace(/[.,]+$/, ''), i = Math.max(t.lastIndexOf(','), t.lastIndexOf('.'));
  let n = Number(t);
  if (i >= 0) {
    const whole = t.slice(0, i).replace(/\D/g, ''), rest = t.slice(i + 1), mixed = t.includes(',') && t.includes('.');
    // "1.234" is een duizendtal; "412.345" uit Opdrachten is een getal met decimalen.
    const thousands = rest.length === 3 && !mixed && Number(whole) > 0 && Number(whole + rest) <= 10000;
    n = Number(thousands ? whole + rest : `${whole}.${rest}`);
  }
  n = Math.round(n);
  return n >= 0 && n <= 10000 ? n : NaN;
}
