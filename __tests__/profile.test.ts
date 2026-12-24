import { buildCsv, cell } from '@/lib/exportCsv';
import { plan, onCount } from '@/lib/reminders';
import { demoState, freshState, reducer } from '@/state/store';

describe('export', () => {
  it('writes a header and one row per logged day', () => {
    const csv = buildCsv(demoState()).trim().split('\n');
    expect(csv[0]).toBe('date,period_started,period_ended,flow,mood,high_energy,symptoms,skin,note,skin_diary,skin_spots,skin_notes,habits_done,active_minutes,food_tried');
    expect(csv.find((r) => r.startsWith('2026-11-17'))).toBe('2026-11-17,yes,,,,,,,,,,,,,');
    expect(csv.find((l) => l.startsWith('2026-12-09'))).toBe('2026-12-09,,,,,,Cramps,Oily,,meh,Chin,Breakout; Oily,3 of 5,,');
  });
  it('keeps notes with commas, quotes and new lines intact', () => {
    expect(cell('tired, "very"\nok')).toBe('"tired, ""very""\nok"');
  });
  it('neutralises spreadsheet formulas in notes', () => {
    expect(cell('=HYPERLINK("x")')).toBe('"\'=HYPERLINK(""x"")"');
    expect(cell('+1')).toBe("'+1");
  });
});

describe('reminders', () => {
  const s = demoState(); // period due 15 Dec, today 9 Dec
  it('plans "period coming" 2 days before, at 09:00', () => {
    const p = plan(s).find((x) => x.id === 'period')!;
    expect(p.date).toBe('2026-12-13');
    expect(p.time).toBe('09:00');
  });
  it('plans the daily check-in at her time', () => {
    expect(plan(s).find((x) => x.id === 'daily')).toMatchObject({ daily: true, time: '20:00' });
  });
  it('fertile reminder goes to the next window', () => {
    const r = reducer(s, { type: 'patch', patch: { reminders: { ...s.reminders, fertile: true } } });
    expect(plan(r).find((x) => x.id === 'fertile')!.date).toBe('2026-12-28');
  });
  it('never says "period" or "fertile" on the lock screen', () => {
    const r = reducer(s, { type: 'patch', patch: { reminders: { period: true, fertile: true, daily: true, workout: true, dailyTime: '20:00' } } });
    for (const p of plan(r)) expect((p.title + ' ' + p.body).toLowerCase()).not.toMatch(/period|fertil|ovulat/);
  });
  it('no period reminder when late or with no data', () => {
    expect(plan({ ...s, today: '2026-12-20' }).find((x) => x.id === 'period')).toBeUndefined();
    expect(plan(freshState('2026-12-09')).find((x) => x.id === 'period')).toBeUndefined();
  });
  it('counts reminders that are on (Profile shows "2 on")', () => {
    expect(onCount(s.reminders)).toBe(2);
  });
});

describe('profile settings', () => {
  it('changes cycle and period length', () => {
    const r = reducer(demoState(), { type: 'settings', cycleLength: 30, periodLength: 4 });
    expect(r.cycle.settings).toEqual({ cycleLength: 30, periodLength: 4 });
  });
});
