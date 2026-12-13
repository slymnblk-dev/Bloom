import { reducer, demoState } from '@/state/store';
import { okTime, plan } from '@/lib/reminders';
import { tr, setLang } from '@/i18n';

describe('reminder times', () => {
  it('uses the times she picked', () => {
    const s0 = demoState({ demo: 'luteal' });
    const s = { ...s0, reminders: { ...s0.reminders, daily: true, workout: true, dailyTime: '21:30', workoutTime: '06:45' } };
    const p = plan(s);
    expect(p.find((x) => x.id === 'daily')!.time).toBe('21:30');
    expect(p.find((x) => x.id === 'workout')!.time).toBe('06:45');
  });
  it('older saved settings without times fall back to the defaults', () => {
    const s0 = demoState({ demo: 'luteal' });
    const s = { ...s0, reminders: { period: true, fertile: true, daily: true, workout: true, dailyTime: '20:00' } };
    const p = plan(s);
    expect(p.find((x) => x.id === 'workout')!.time).toBe('08:00');
    expect(p.filter((x) => x.id === 'period' || x.id === 'fertile').every((x) => x.time === '09:00')).toBe(true);
  });
  it('rejects broken times', () => {
    expect(okTime('25:00', '08:00')).toBe('08:00');
    expect(okTime('7:5', '08:00')).toBe('08:00');
    expect(okTime('07:45', '08:00')).toBe('07:45');
  });
});

describe('language is picked, not cycled', () => {
  it('sets exactly the chosen language', () => {
    const s = reducer(demoState({}), { type: 'patch', patch: { lang: 'de' } });
    expect(s.lang).toBe('de');
  });
});

describe('undo a removed period', () => {
  it('brings the period back exactly', () => {
    const s0 = demoState({ demo: 'luteal' });
    const start = [...s0.cycle.periodStarts].sort().pop()!;
    const gone = reducer(s0, { type: 'removePeriod', start });
    expect(gone.cycle.periodStarts).not.toContain(start);
    const back = reducer(gone, { type: 'restoreCycle', cycle: s0.cycle });
    expect(back.cycle).toEqual(s0.cycle);
  });
});

describe('German', () => {
  afterAll(() => setLang('en'));
  it('translates the new words', () => {
    setLang('de');
    expect(tr('Your language')).toBe('Deine Sprache');
    expect(tr('Save · 07:30')).toBe('Speichern · 07:30');
    expect(tr('Period removed')).toBe('Periode entfernt');
  });
});
