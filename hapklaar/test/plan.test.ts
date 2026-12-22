import { describe, expect, it } from 'vitest';
import { readBurn } from '../src/burn';
import { advise, bmr, dailyUse, DIETS, draftOf, grams, healthy, makePlan, pace, readGoals, splitOf, stepError, weekRange, type Draft } from '../src/plan';
import { TIPS, tipFor } from '../src/tips';
import type { Profile } from '../src/types';

const who: Profile = { sex: 'm', age: 30, height: 180, sleep: 8, job: 'kantoor', workDays: 5, workHours: 8, free: 'redelijk', sport: 0 };
const draft = (o: Partial<Draft> = {}): Draft => ({ ...draftOf(null), sex: 'm', age: '30', height: '180', weight: '80', target: '75', weeks: 10, diet: 'eiwit', ...o });

describe('verbruik', () => {
  it('Mifflin-St Jeor', () => { expect(bmr('m', 80, 180, 30)).toBe(1780); expect(bmr('v', 65, 168, 40)).toBe(1339); });
  it('komt uit op het rekenvoorbeeld', () => expect(Math.round(dailyUse(who, 80))).toBe(2602));
  it('negeert werkuren zonder werk en telt sport mee', () => {
    expect(dailyUse({ ...who, job: 'geen' }, 80)).toBe(dailyUse({ ...who, job: 'geen', workHours: 1 }, 80));
    expect(dailyUse({ ...who, sport: 4 }, 80)).toBeGreaterThan(dailyUse(who, 80));
  });
});

describe('advies', () => {
  it('0,5 kg per week eraf', () => {
    expect(advise(who, 80, 75, 10)).toMatchObject({ kcal: 2050, weeks: 10, limited: false });
    expect(grams(2050, DIETS.find(d => d.id === 'eiwit')!.split)).toEqual({ kcal: 2050, c: 256, p: 128, f: 57 });
  });
  it('op gewicht blijven en aankomen', () => {
    expect(advise(who, 80, 80, 0)).toMatchObject({ kcal: 2600, weeks: 0 });
    expect(advise(who, 80, 82, 8).kcal).toBe(2880);
  });
  it('laat 2 kg per week kiezen, maar houdt 1.500 kcal aan en geeft dan een eerlijke datum', () => {
    expect(weekRange(80, 70).min).toBe(5);
    const a = advise(who, 80, 70, 5);
    expect(a).toMatchObject({ kcal: 1500, limited: true, weeks: 10 });
    expect(makePlan(draft({ target: '70', weeks: 5 }), '2026-12-22').plan.endDate).toBe('2027-03-02');
  });
  it('2 kg per week lukt echt bij een hoog verbruik', () => {
    const heavy = { ...who, job: 'zwaar' as const, free: 'heel' as const, sport: 7 };
    expect(advise(heavy, 120, 100, 10)).toMatchObject({ limited: false, weeks: 10 });
  });
  it('geeft geen datum als er niets overblijft om op af te vallen', () => {
    const small = { ...who, sex: 'v' as const, age: 80, height: 150, job: 'geen' as const, free: 'weinig' as const };
    expect(advise(small, 50, 45, 10)).toMatchObject({ kcal: 1500, weeks: null, limited: true });
  });
  it('nooit onder 1.500', () => { for (let w = 1; w < 60; w++) expect(advise(who, 80, 60, w).kcal).toBeGreaterThanOrEqual(1500); });
});

describe('tempo', () => {
  it('grenzen', () => {
    expect(weekRange(85, 70)).toEqual({ min: 8, start: 30, max: 75 });
    expect(weekRange(70, 71)).toEqual({ min: 2, start: 4, max: 10 });
    expect(weekRange(70, 69.4).min).toBe(1);
  });
  it('waarschuwt oplopend', () => expect([20, 14, 10, 9, 5].map(w => pace(80, 70, w))).toEqual(['ok', 'ok', 'hard', 'fast', 'fast']));
});

describe('vragenlijst', () => {
  it('alleen 18+', () => { expect(stepError('over', draft({ age: '17' }))).toMatch(/18/); expect(stepError('over', draft({ age: '18' }))).toBe(''); });
  it('weigert lege vakken', () => {
    expect(stepError('over', draft({ age: '' }))).not.toBe(''); expect(stepError('over', draft({ sex: '' }))).not.toBe('');
    expect(stepError('gewicht', draft({ weight: '' }))).not.toBe(''); expect(stepError('doel', draft({ target: '' }))).not.toBe('');
  });
  it('geen streefgewicht met ondergewicht, wel aankomen vanuit ondergewicht', () => {
    expect(healthy(180)[0]).toBeCloseTo(59.94);
    expect(stepError('doel', draft({ target: '59' }))).toMatch(/60 kg/);
    expect(stepError('doel', draft({ target: '60' }))).toBe('');
    expect(stepError('doel', draft({ weight: '55', target: '58' }))).toBe('');
  });
  it('uren passen in een dag', () => expect(stepError('werk', draft({ sleep: 12, workHours: 13 }))).toMatch(/24/));
  it('eigen verdeling is precies 100', () => {
    expect(stepError('verdeling', draft({ diet: 'eigen', own: { c: '50', p: '25', f: '26' } }))).toMatch(/101/);
    expect(stepError('verdeling', draft({ diet: 'eigen', own: { c: '50', p: '25', f: '25' } }))).toBe('');
    expect(stepError('verdeling', draft({ diet: 'eigen', own: { c: '50', p: '', f: '50' } }))).not.toBe('');
  });
  it('alle kaarten tellen op tot 100', () => { for (const d of DIETS) expect(d.split.c + d.split.p + d.split.f, d.id).toBe(100); });
  it('vult een bestaand plan terug in', () => {
    const { plan } = makePlan(draft({ weight: '80,5' }), '2026-12-22');
    expect(draftOf(plan)).toMatchObject({ weight: '80,5', target: '75', diet: 'eiwit', age: '30' });
    expect(draftOf(plan, 79).weight).toBe('79');
  });
});

describe('zelf invullen', () => {
  const g = { kcal: '2.000', p: '130', c: '200', f: '70' };
  it('ondergrens 1.200', () => {
    expect(readGoals(g, false)).toEqual({ kcal: 2000, p: 130, c: 200, f: 70, addBurn: false });
    expect(readGoals({ ...g, kcal: '1199' }, false)).toMatch(/1\.200/);
    expect(readGoals({ ...g, kcal: '1200' }, false)).toMatchObject({ kcal: 1200 });
    expect(readGoals({ ...g, p: '' }, false)).toMatch(/elk vak/);
  });
  it('percentages uit grammen', () => expect(splitOf({ kcal: 2050, c: 256, p: 128, f: 57 })).toEqual({ c: 50, p: 25, f: 25 }));
});

describe('verbrande kcal', () => {
  it('leest één getal', () => {
    for (const [t, n] of [['412', 412], ['412,7 kcal', 413], ['1.234', 1234], ['1.234,5', 1235], ['412.345', 412], ['0', 0], ['\n 380 kcal\n', 380]] as const) expect(readBurn(t), t).toBe(n);
  });
  it('weigert onzin en meerdere getallen', () => { for (const t of ['', 'geen', '100\n200', '412/600', '20000']) expect(readBurn(t), t).toBeNaN(); });
});

it('elke dag een tip', () => {
  expect(TIPS.length).toBeGreaterThanOrEqual(14);
  expect(tipFor('2026-12-22')).not.toEqual(tipFor('2026-12-23'));
});
