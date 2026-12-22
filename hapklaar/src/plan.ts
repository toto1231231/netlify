import { shift } from './dates';
import { nf, num } from './numbers';
import type { Free, Goals, Job, Macros, Plan, Profile, Sex, Split } from './types';

/* ---------- grenzen ---------- */
export const MIN_ADVICE = 1500;
export const MIN_MANUAL = 1200;
export const MAX_MANUAL = 8000;
export const MAX_LOSS = 2, MAX_GAIN = 0.5; // kg per week
const DEFAULT_LOSS = 0.5, DEFAULT_GAIN = 0.25, SLOWEST = 0.2;
const KCAL_PER_KG = 7700;

/* ---------- verbruik ---------- */
export const JOBS: [Job, string, number][] = [
  ['geen', 'Geen werk', 0], ['kantoor', 'Kantoorwerk', 1.5], ['licht', 'Staand, licht werk', 2],
  ['gemiddeld', 'Staand, gemiddeld werk', 2.5], ['zwaar', 'Staand, zwaar werk', 3.5],
];
export const FREE: [Free, string, string, number][] = [
  ['weinig', 'Weinig actief', 'Ik zit veel', 1.5],
  ['redelijk', 'Redelijk actief', 'Ik loop en beweeg geregeld', 1.8],
  ['heel', 'Heel actief', 'Ik ben bijna altijd in beweging', 2.2],
];
const SLEEP = 1, SPORT = 6;

/** Ruststofwisseling volgens Mifflin-St Jeor. */
export const bmr = (sex: Sex, kg: number, cm: number, age: number): number =>
  10 * kg + 6.25 * cm - 5 * age + (sex === 'm' ? 5 : -161);

/**
 * Verbruik per dag: elk uur telt als een veelvoud van de ruststofwisseling.
 * De methode en de orde van grootte komen uit het FAO/WHO/UNU-rapport over energiebehoefte (2001).
 */
export function dailyUse(p: Profile, kg: number): number {
  const work = p.job === 'geen' ? 0 : p.workDays * p.workHours / 7, sport = p.sport / 7;
  const free = Math.max(0, 24 - p.sleep - work - sport);
  const sum = p.sleep * SLEEP + work * JOBS.find(j => j[0] === p.job)![2] + sport * SPORT + free * FREE.find(f => f[0] === p.free)![3];
  return bmr(p.sex, kg, p.height, p.age) * sum / 24;
}

/** Gezond gewicht bij deze lengte (BMI 18,5 tot 25). */
export const healthy = (cm: number): [number, number] => [18.5 * (cm / 100) ** 2, 25 * (cm / 100) ** 2];

/* ---------- tempo ---------- */
/** Kleinste, voorgestelde en grootste aantal weken voor dit gewichtsverschil. */
export function weekRange(from: number, to: number): { min: number; start: number; max: number } {
  const d = Math.abs(to - from), loss = to < from;
  const weeks = (rate: number) => Math.max(1, Math.ceil(Math.round(d / rate * 1e6) / 1e6));
  return { min: weeks(loss ? MAX_LOSS : MAX_GAIN), start: weeks(loss ? DEFAULT_LOSS : DEFAULT_GAIN), max: weeks(loss ? SLOWEST : SLOWEST / 2) };
}
export type Pace = 'ok' | 'hard' | 'fast';
export const pace = (from: number, to: number, weeks: number): Pace => {
  const r = (from - to) / weeks;
  return r > 1 ? 'fast' : r >= 0.75 ? 'hard' : 'ok';
};

export interface Advice {
  use: number; kcal: number;
  /** Weken die het bij dit dagdoel echt duurt; null als het zo niet lukt. */
  weeks: number | null;
  /** De ondergrens van 1.500 kcal maakt het gekozen tempo onhaalbaar. */
  limited: boolean;
}
export function advise(p: Profile, from: number, to: number, weeks: number): Advice {
  const use = dailyUse(p, from), d = to - from;
  const wanted = d === 0 ? use : use + d * KCAL_PER_KG / (weeks * 7);
  const kcal = Math.max(MIN_ADVICE, Math.round(wanted / 10) * 10);
  if (d >= 0 || wanted >= MIN_ADVICE) return { use, kcal, weeks: d === 0 ? 0 : weeks, limited: false };
  const gap = use - kcal; // zoveel kcal per dag blijft er over om op af te vallen
  return { use, kcal, weeks: gap >= 50 ? Math.ceil(-d * KCAL_PER_KG / gap / 7) : null, limited: true };
}

/* ---------- verdeling ---------- */
export const DIETS: { id: string; name: string; text: string; split: Split }[] = [
  { id: 'balans', name: 'Gebalanceerd', text: 'Van alles wat. Een rustig beginpunt als je geen voorkeur hebt.', split: { c: 55, p: 15, f: 30 } },
  { id: 'sporter', name: 'Sporter', text: 'Iets meer eiwit, met genoeg koolhydraten om op te trainen.', split: { c: 55, p: 20, f: 25 } },
  { id: 'cardio', name: 'Cardio', text: 'Veel koolhydraten, voor wie vaak hardloopt, fietst of zwemt.', split: { c: 60, p: 20, f: 20 } },
  { id: 'eiwit', name: 'Eiwitrijk', text: 'Een kwart van je energie uit eiwit. Dat verzadigt goed.', split: { c: 50, p: 25, f: 25 } },
  { id: 'lowcarb', name: 'Koolhydraatarm', text: 'Minder brood, rijst en pasta, en wat meer vet.', split: { c: 35, p: 25, f: 40 } },
  { id: 'eigen', name: 'Zelf instellen', text: 'Kies je eigen percentages. Samen zijn ze 100.', split: { c: 45, p: 25, f: 30 } },
];
export const grams = (kcal: number, s: Split): Macros =>
  ({ kcal, c: Math.round(kcal * s.c / 400), p: Math.round(kcal * s.p / 400), f: Math.round(kcal * s.f / 900) });

/** Percentages die bij doelen in gram horen. */
export function splitOf(g: Macros): Split {
  const c = g.c * 4, p = g.p * 4, f = g.f * 9, sum = c + p + f || 1;
  return { c: Math.round(c / sum * 100), p: Math.round(p / sum * 100), f: Math.round(f / sum * 100) };
}

/* ---------- vragenlijst ---------- */
export interface Draft {
  sex: Sex | ''; age: string; height: string; weight: string; sleep: number;
  job: Job; workDays: number; workHours: number; free: Free; sport: number;
  target: string; weeks: number; diet: string; own: { c: string; p: string; f: string };
}
export const STEPS = ['over', 'gewicht', 'slaap', 'werk', 'vrij', 'doel', 'verdeling', 'overzicht'] as const;
export type Step = (typeof STEPS)[number];

export const LIMITS = { sleep: [3, 14], workDays: [1, 7], workHours: [1, 16], sport: [0, 25] } as const;

export function draftOf(plan: Plan | null, weight?: number): Draft {
  const own = plan?.diet === 'eigen' ? plan.split : DIETS.at(-1)!.split, p = plan?.profile;
  const text = (n?: number) => n == null ? '' : String(n).replace('.', ',');
  return {
    sex: p?.sex ?? '', age: text(p?.age), height: text(p?.height), weight: text(weight ?? plan?.start),
    sleep: p?.sleep ?? 8, job: p?.job ?? 'kantoor', workDays: p?.workDays ?? 5, workHours: p?.workHours ?? 8,
    free: p?.free ?? 'redelijk', sport: p?.sport ?? 0, target: text(plan?.target), weeks: 0, diet: plan?.diet ?? 'balans',
    own: { c: text(own.c), p: text(own.p), f: text(own.f) },
  };
}
export const kg = (s: string): number => Math.round(num(s) * 10) / 10;

export function profileOf(d: Draft): Profile {
  return {
    sex: d.sex || 'm', age: num(d.age), height: num(d.height), sleep: d.sleep, job: d.job,
    workDays: d.workDays, workHours: d.workHours, free: d.free, sport: d.sport,
  };
}
export function splitOfDraft(d: Draft): Split {
  if (d.diet !== 'eigen') return DIETS.find(x => x.id === d.diet)!.split;
  return { c: num(d.own.c), p: num(d.own.p), f: num(d.own.f) };
}

/** Geeft een melding als deze stap nog niet klopt, anders een lege tekst. */
export function stepError(step: Step, d: Draft): string {
  const between = (v: number, a: number, b: number) => v >= a && v <= b;
  if (step === 'over') {
    if (!d.sex) return 'Kies welke formule bij je past.';
    if (num(d.age) < 18) return 'Deze berekening is alleen voor volwassenen vanaf 18 jaar.';
    if (!between(num(d.age), 18, 100)) return 'Vul je leeftijd in jaren in.';
    if (!between(num(d.height), 120, 230)) return 'Vul je lengte in centimeters in, bijvoorbeeld 178.';
  }
  if (step === 'gewicht' && !between(kg(d.weight), 35, 300)) return 'Vul je gewicht in kilo in, tussen 35 en 300.';
  if (step === 'werk' && d.job !== 'geen' && d.sleep + d.workHours > 24) return 'Slaap en werk zijn samen meer dan 24 uur.';
  if (step === 'vrij' && d.sleep + (d.job === 'geen' ? 0 : d.workDays * d.workHours / 7) + d.sport / 7 > 24) return 'Slaap, werk en sport passen samen niet in een dag.';
  if (step === 'doel') {
    const from = kg(d.weight), to = kg(d.target), min = Math.ceil(healthy(num(d.height))[0] * 10) / 10;
    if (!between(to, 35, 300)) return 'Vul je streefgewicht in kilo in.';
    if (to < from && to < min) return `Kies minimaal ${nf(min, 1)} kg. Lager is ondergewicht bij jouw lengte.`;
  }
  if (step === 'verdeling' && d.diet === 'eigen') {
    const s = splitOfDraft(d), v = [s.c, s.p, s.f];
    if (v.some(x => !Number.isInteger(x) || x < 5)) return 'Vul drie hele percentages in, elk minimaal 5.';
    if (s.c + s.p + s.f !== 100) return `Samen moet het 100% zijn. Nu is het ${s.c + s.p + s.f}%.`;
  }
  return '';
}

export function makePlan(d: Draft, today: string): { plan: Plan; advice: Advice } {
  const profile = profileOf(d), start = kg(d.weight), target = kg(d.target);
  const advice = advise(profile, start, target, d.weeks);
  return {
    advice,
    plan: {
      id: 'plan', profile, start, startDate: today, target, weeks: d.weeks, diet: d.diet, split: splitOfDraft(d),
      kcal: advice.kcal, endDate: advice.weeks ? shift(today, advice.weeks * 7) : '',
    },
  };
}

/* ---------- doelen zelf invullen ---------- */
export function readGoals(t: Record<'kcal' | 'p' | 'c' | 'f', string>, addBurn: boolean): Goals | string {
  const g = { kcal: Math.round(num(t.kcal)), p: Math.round(num(t.p)), c: Math.round(num(t.c)), f: Math.round(num(t.f)), addBurn };
  if ([g.kcal, g.p, g.c, g.f].some(Number.isNaN)) return 'Vul in elk vak een getal in.';
  if (g.kcal < MIN_MANUAL) return `Kies minimaal ${nf(MIN_MANUAL)} kcal. Minder eten doe je beter samen met een diëtist of huisarts.`;
  if (g.kcal > MAX_MANUAL) return `Dat is wel heel veel. Kies maximaal ${nf(MAX_MANUAL)} kcal.`;
  return g;
}
