import { dayName, parse } from './dates';
import { nf, toInput } from './numbers';
import { advise, DIETS, FREE, grams, healthy, JOBS, kg, LIMITS, makePlan, MIN_ADVICE, pace, profileOf, splitOf, weekRange, type Draft, type Step } from './plan';
import { num } from './numbers';
import type { Data } from './store';
import type { Goals, Split } from './types';
import { wantsMotion } from './motion';
import { h, icon, MACROS, STRIPES } from './views';

const date = (s: string): string => parse(s).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' });
const kilo = (n: number): string => `${nf(n, 1)} kg`;

/** Barcode waarvan de streepjes verdeeld zijn over de macro's. */
function splitBars(s: Split): string {
  const n = STRIPES.length, p = Math.round(n * s.p / 100), c = Math.round(n * (s.p + s.c) / 100);
  return `<span class="bc" aria-hidden="true">${STRIPES.map((w, i) => `<i style="flex:${w}" class="${i < p ? 'p' : i < c ? 'c' : 'f'}"></i>`).join('')}</span>`;
}
const progressBars = (part: number): string => {
  const n = Math.round(STRIPES.length * Math.min(1, Math.max(0, part)));
  return `<span class="bc" aria-hidden="true">${STRIPES.map((w, i) => `<i style="flex:${w}" class="${i < n ? 'g' : ''}"></i>`).join('')}</span>`;
};
const WHY = { p: 'Voor het behoud en herstel van je spieren.', c: 'Je belangrijkste brandstof, zeker bij sport.', f: 'Nodig voor onder andere vitamines A, D en E.' };
const macroRows = (g: { p: number; c: number; f: number }, s: Split): string => MACROS.map(([k, label]) =>
  `<div class="mr"><svg viewBox="0 0 76 76" aria-hidden="true"><g fill="none" stroke-width="7" transform="rotate(-90 38 38)"><circle cx="38" cy="38" r="33" stroke="var(--off)"/><circle cx="38" cy="38" r="33" stroke="var(--${k})" stroke-linecap="round" pathLength="100" stroke-dasharray="${s[k]} 200"/></g><text x="38" y="44" fill="var(--${k})">${s[k]}%</text></svg><div><b>${label} <span class="num">${nf(g[k])} g</span></b><p class="small mute">${WHY[k]}</p></div></div>`).join('');

/** "10 kg eraf", "3 kg erbij" of "Op gewicht blijven". */
const goalText = (from: number, to: number): string => {
  const d = Math.round((to - from) * 10) / 10;
  return d === 0 ? 'Op gewicht blijven' : `${kilo(Math.abs(d))} ${d < 0 ? 'eraf' : 'erbij'}`;
};

/* ---------- tabblad Doelen ---------- */
export function goalsView(data: Data): string {
  const { plan, goals } = data, now = [...data.weights].sort((a, b) => a.date.localeCompare(b.date)).at(-1)?.kg ?? plan?.start ?? 0;
  const diet = plan && DIETS.find(d => d.id === plan.diet);
  const own = plan && goals && goals.kcal !== plan.kcal;
  const total = plan ? plan.start - plan.target : 0;
  return `<div class="page"><h1>Je doelen</h1>
  ${plan ? `<section class="card pc">${progressBars(total ? (plan.start - now) / total : 1)}
    <h2>${goalText(plan.start, plan.target)}</h2><p class="mute">${plan.endDate ? `rond ${date(plan.endDate)}` : plan.start === plan.target ? `sinds ${date(plan.startDate)}` : 'zonder einddatum'}</p>
    <dl><div><dt>Start</dt><dd>${kilo(plan.start)}</dd></div><div><dt>Nu</dt><dd>${kilo(now)}</dd></div><div><dt>Doel</dt><dd>${kilo(plan.target)}</dd></div></dl></section>
    <div class="two" style="margin-top:10px"><button class="alt" data-a="weight">Gewicht bijwerken</button><button class="alt" data-a="wizard">Plan aanpassen</button></div>`
    : `<section class="card pc">${splitBars(DIETS[0]!.split)}<h2>Een plan dat bij je past</h2><p class="mute">Beantwoord een paar vragen over je lichaam, je dag en je doel. De app rekent daarmee een dagdoel en je macro’s uit.</p><button class="main" data-a="wizard" style="margin-top:14px">Maak mijn plan</button></section>`}
  ${goals ? `<p class="big"><strong class="num">${nf(goals.kcal)}</strong> kcal per dag</p><p class="mute">${own ? 'Zelf aangepast.' : diet ? `Verdeling: ${diet.name.toLowerCase()}.` : 'Zelf ingevuld.'}</p>
    <div class="mrs">${macroRows(goals, splitOf(goals))}</div>
    <label class="chk"><input type="checkbox" id="addburn"${goals.addBurn ? ' checked' : ''}><span>Tel verbrande kcal op bij mijn dagbudget</span></label>
    <p class="small mute">${plan ? 'Laat dit uit. Je werk, beweging en sport zitten al in je plan en tellen anders dubbel.' : 'Laat dit uit als sport al in je doel zit. Anders telt je beweging dubbel.'}</p>` : ''}
  <button class="link" data-a="manual" style="margin-top:14px">Doelen zelf invullen</button>
  <label class="chk" id="mo"><input type="checkbox" id="motion"${wantsMotion() ? ' checked' : ''}><span>Animaties</span></label></div>`;
}

export function manualSheet(g: Goals): string {
  return `<form id="gf" novalidate><div class="fields">${([['kcal', 'Calorieën (kcal)'], ['p', 'Eiwit (g)'], ['c', 'Koolhydraten (g)'], ['f', 'Vet (g)']] as const).map(([k, n]) => `<label>${n}<input id="g-${k}" inputmode="numeric" autocomplete="off" value="${g[k]}"></label>`).join('')}</div>
  <p id="gsum" class="small mute"></p><p id="ferr" class="err" role="alert" style="margin-top:12px" hidden></p></form>`;
}
export const weightSheet = (now: string): string => `<form id="wf" novalidate><label for="wk"><b>Je gewicht vandaag (kg)</b></label><input id="wk" inputmode="decimal" autocomplete="off" value="${h(now)}" style="margin-top:4px">
  <p id="ferr" class="err" role="alert" style="margin-top:12px" hidden></p><p class="small mute" style="margin-top:10px">Je dagdoel verandert hier niet van. Ben je een paar kilo verder, tik dan op Plan aanpassen voor een nieuwe berekening.</p></form>`;

/* ---------- vragenlijst ---------- */
export const QUESTION: Record<Step, string> = {
  over: 'Vertel iets over jezelf', gewicht: 'Hoeveel weeg je nu?', slaap: 'Hoeveel uur slaap je per nacht?', werk: 'Wat voor werk doe je?',
  vrij: 'Hoe actief is je vrije tijd?', doel: 'Waar wil je naartoe?', verdeling: 'Welke verdeling past bij je?', overzicht: 'Dit is je plan',
};
const MINUS = 'M5 12h14', ADD = 'M12 5v14M5 12h14';
const stepper = (k: keyof typeof LIMITS, label: string, value: number, unit: string): string =>
  `<div class="stp"><b id="l-${k}">${label}</b><div role="group" aria-labelledby="l-${k}"><button data-a="bump" data-k="${k}" data-v="-1" aria-label="Minder">${icon(MINUS)}</button><output id="o-${k}" class="num">${value}</output><button data-a="bump" data-k="${k}" data-v="1" aria-label="Meer">${icon(ADD)}</button></div><span class="small mute">${unit}</span></div>`;
const choice = (k: string, v: string, on: boolean, title: string, sub = ''): string =>
  `<button class="opt" data-a="choose" data-k="${k}" data-v="${v}" aria-pressed="${on}"><b>${title}</b>${sub ? `<span class="small">${sub}</span>` : ''}</button>`;
const field = (k: string, label: string, value: string, mode = 'decimal'): string =>
  `<label>${label}<input data-d="${k}" inputmode="${mode}" autocomplete="off" value="${h(value)}"></label>`;

export function stepView(step: Step, d: Draft, today: string): string {
  switch (step) {
    case 'over': return `<p class="mute ctr">Alles blijft op je iPhone.</p><div class="opts row2">${choice('sex', 'm', d.sex === 'm', 'Man')}${choice('sex', 'v', d.sex === 'v', 'Vrouw')}</div>
      <p class="small mute ctr">De formule kent alleen deze twee. Kies wat het best bij je lichaam past.</p><div class="fields">${field('age', 'Leeftijd (jaar)', d.age, 'numeric')}${field('height', 'Lengte (cm)', d.height)}</div>`;
    case 'gewicht': return `<div class="huge"><input data-d="weight" aria-label="Gewicht in kilo" inputmode="decimal" autocomplete="off" value="${h(d.weight)}"><span class="mute">kg</span></div>`;
    case 'slaap': return stepper('sleep', 'Slaap', d.sleep, 'uur per nacht');
    case 'werk': return `<div class="opts">${JOBS.map(([v, n]) => choice('job', v, d.job === v, n)).join('')}</div><div id="hours" class="stps"${d.job === 'geen' ? ' hidden' : ''}>${stepper('workDays', 'Werkdagen', d.workDays, 'per week')}${stepper('workHours', 'Uren', d.workHours, 'per werkdag')}</div>`;
    case 'vrij': return `<p class="mute ctr">Sport tel je hieronder apart.</p><div class="opts">${FREE.map(([v, n, s]) => choice('free', v, d.free === v, n, s)).join('')}</div>${stepper('sport', 'Sport', d.sport, 'uur per week')}`;
    case 'doel': {
      const [a, b] = healthy(num(d.height));
      return `<div class="to"><span class="mute num">${nf(kg(d.weight), 1)}</span><span class="acc">${icon('M5 6l6 6-6 6M12 6l6 6-6 6')}</span><input data-d="target" aria-label="Streefgewicht in kilo" inputmode="decimal" autocomplete="off" value="${h(d.target)}"><span class="mute">kg</span></div>
      <p class="small mute ctr">Een gezond gewicht bij jouw lengte ligt tussen ${nf(Math.ceil(a))} en ${nf(Math.floor(b))} kg.</p><div id="pace"></div>`;
    }
    case 'verdeling': return `<div id="cards" class="cards" tabindex="0" role="group" aria-label="Verdelingen">${DIETS.map(x => `<button class="dc" data-a="diet" data-v="${x.id}" aria-pressed="${d.diet === x.id}">${splitBars(x.split)}<b>${x.name}</b>${x.id === 'eigen' ? '<span class="mute">Jij bepaalt de percentages</span>' : ([['c', 'Koolhydraten'], ['p', 'Eiwit'], ['f', 'Vet']] as const).map(([k, n]) => `<span><em class="num" style="color:var(--${k})">${x.split[k]}%</em> ${n}</span>`).join('')}</button>`).join('')}</div><div id="diet">${dietText(d)}</div>`;
    case 'overzicht': {
      const { plan, advice } = makePlan(d, today), g = grams(plan.kcal, plan.split);
      return `<div class="ctr"><p class="total num">${nf(plan.kcal)}</p><p class="mute">kcal per dag</p></div>
      <section class="card pc">${splitBars(plan.split)}<h2>${goalText(plan.start, plan.target)}</h2><p class="mute">${plan.start === plan.target ? `Je blijft rond ${kilo(plan.start)}.` : plan.endDate ? `Van ${kilo(plan.start)} naar ${kilo(plan.target)}, rond ${date(plan.endDate)}.` : 'Met dit dagdoel is geen einddatum te geven.'}</p></section>
      ${advice.limited ? `<p class="note">${limitText(advice.weeks, plan.weeks)}</p>` : ''}
      <div class="mrs">${macroRows(g, plan.split)}</div>
      <p class="small mute">Je verbruikt naar schatting ${nf(Math.round(advice.use / 10) * 10)} kcal per dag. Berekend met de formule van Mifflin-St Jeor en je dagindeling. Het is een beginpunt en geen medisch advies. Ben je zwanger, ziek of had je eerder een eetstoornis? Overleg dan eerst met je huisarts of een diëtist.</p>`;
    }
  }
}
const limitText = (weeks: number | null, chosen: number): string => weeks == null
  ? `Je dagdoel gaat niet onder ${nf(MIN_ADVICE)} kcal. Je verbruik ligt daar te dichtbij om zo af te vallen. Meer bewegen helpt dan meer dan minder eten.`
  : `Je dagdoel gaat niet onder ${nf(MIN_ADVICE)} kcal. Daarmee duurt het naar schatting ${weeks} ${weeks === 1 ? 'week' : 'weken'} in plaats van ${chosen}.`;

export const dietText = (d: Draft): string => {
  const x = DIETS.find(i => i.id === d.diet)!;
  return `<p class="mute ctr">${x.text}</p>${d.diet === 'eigen' ? `<div class="fields three">${field('own.c', 'Koolh. %', d.own.c, 'numeric')}${field('own.p', 'Eiwit %', d.own.p, 'numeric')}${field('own.f', 'Vet %', d.own.f, 'numeric')}</div>` : ''}`;
};

/** Tempo onder het streefgewicht. De schuif zelf blijft staan tijdens het schuiven; alleen de tekst verandert. */
export function paceView(d: Draft): string {
  const r = weekRange(kg(d.weight), kg(d.target));
  return `<div class="row sp" id="ptop"></div><input type="range" id="weeks" aria-label="Aantal weken" min="${r.min}" max="${r.max}" step="1" value="${d.weeks}"><div id="ptext"></div>`;
}
export function paceText(d: Draft): { top: string; text: string; level: string } {
  const from = kg(d.weight), to = kg(d.target), level = to > from ? 'ok' : pace(from, to, d.weeks), a = advise(profileOf(d), from, to, d.weeks);
  const say = to > from ? 'Rustig aankomen' : { ok: 'Goed vol te houden', hard: 'Lastiger vol te houden', fast: 'Erg snel. Overleg dit met je huisarts of een diëtist.' }[level];
  return {
    level, top: `<strong>${d.weeks} ${d.weeks === 1 ? 'week' : 'weken'}</strong><span class="mute num">${nf(Math.abs(from - to) / d.weeks, 1)} kg per week</span>`,
    text: `<p class="lv">${say}</p>${a.limited ? `<p class="note">${limitText(a.weeks, d.weeks)}</p>` : ''}`,
  };
}

/* ---------- verbrande kcal ---------- */
export function burnSheet(day: string, value: number | undefined, adds: boolean): string {
  return `<form id="bf" novalidate><label for="bi"><b>Actieve kcal van ${h(dayName(day).toLowerCase())}</b></label>
  <div class="row" style="margin-top:4px"><input id="bi" inputmode="decimal" autocomplete="off" placeholder="Bijvoorbeeld 412" value="${value == null ? '' : toInput(value)}"><button type="button" class="alt" data-a="paste" style="width:auto;flex:none">Plak</button></div>
  <p id="ferr" class="err" role="alert" style="margin-top:12px" hidden></p>
  <p class="small mute" style="margin-top:10px">Dit is het getal bij Bewegen in de Conditie-app. Een web-app mag Apple Gezondheid niet zelf uitlezen. ${adds ? 'Het telt mee in je dagbudget.' : 'Het telt niet mee in je dagbudget. Dat kun je aanzetten bij Doelen.'}</p></form>
  <details><summary>Sneller met een opdracht</summary><p class="small mute">Eén keer instellen in de app Opdrachten. De namen staan hier in het Engels.</p>
  <ol><li>Maak een nieuwe opdracht en voeg <b>Find Health Samples</b> toe.</li><li>Kies als type <b>Active Energy</b> en zet Start Date op <b>is today</b>.</li><li>Zet Group By op <b>Day</b>, zodat je één dagtotaal krijgt.</li><li>Voeg <b>Copy to Clipboard</b> toe en zet de opdracht op je beginscherm.</li></ol>
  <p class="small">Tik daarna op de opdracht, open dit venster en tik op Plak.</p></details>`;
}
