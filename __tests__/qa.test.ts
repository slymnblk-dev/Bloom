// Bugs found in the December 2026 QA round. Each test is one thing that went wrong.
import { AppState, demoState, emptyLog, freshState, loadSaved, reducer } from '@/state/store';
import { storage } from '@/state/storage.memory';
import { applyPeriodLog, cycleInfo, defaultMode, periodLengthFor } from '@/lib/cycle';
import { keyDates } from '@/lib/areas';
import { plan } from '@/lib/reminders';
import { STRETCH, mealFor, skinFor, tipKind, whyMove, workoutById, workoutsFor } from '@/lib/tips';
import { isGentle, todoTab } from '@/lib/habits';
import { gentleOn } from '@/lib/lifeStage';
import { phaseOnDate } from '@/lib/phaseOnDate';
import { buildCsv } from '@/lib/exportCsv';
import { initial } from '@/lib/name';
import { addDays } from '@/lib/dates';
import { setLang, tr } from '@/i18n';

const T = '2026-12-09';
const user = (p: Partial<AppState> = {}): AppState => ({ ...freshState(T), onboarded: true, ...p });
const cyc = (starts: string[], ends: string[] = []) => ({ periodStarts: starts, periodEnds: ends, settings: { cycleLength: 28, periodLength: 5 } });

describe('logging never changes the cycle by accident', () => {
  it('a mood log on day 2 of a period does not end it', () => {
    const s = user({ cycle: cyc(['2026-12-08']) });
    const after = reducer(s, { type: 'savePeriod', date: T, mode: defaultMode(s.cycle, T), flow: 2, symptoms: [], skin: [] });
    expect(after.cycle).toEqual(s.cycle);
  });
  it('still bleeding on day 6 or 7 makes the period longer, not a new cycle', () => {
    let c = applyPeriodLog(cyc(['2026-12-04']), T, 0);
    expect(c.periodStarts).toEqual(['2026-12-04']);
    expect(periodLengthFor(c, '2026-12-04')).toBe(6);
    c = applyPeriodLog(c, '2026-12-10', 0);
    expect(periodLengthFor(c, '2026-12-04')).toBe(7);
    expect(cycleInfo(c, '2026-12-10')!.phase).toBe('period');
    expect(phaseOnDate(c, '2026-12-10')).toBe('period'); // same answer everywhere
  });
  it('a real new period weeks later still starts a new cycle', () => {
    expect(applyPeriodLog(cyc(['2026-11-10']), T, 0).periodStarts).toEqual(['2026-11-10', T]);
  });
  it('ending a period that was never started changes nothing', () => {
    const c = cyc([]);
    expect(applyPeriodLog(c, T, 1)).toBe(c);
  });
  it('un-picking a mood clears it', () => {
    const s = user({ logs: { [T]: { ...emptyLog(), mood: 3 } } });
    expect(reducer(s, { type: 'mood', date: T, mood: undefined }).logs[T].mood).toBeUndefined();
  });
});

describe('very late periods', () => {
  const s = user({ cycle: cyc(['2026-09-25']) }); // 75 days ago
  it('never shows fertile days in the past', () => {
    expect(keyDates(cycleInfo(s.cycle, T)!, T).fertile[1] >= T).toBe(true);
  });
  it('tips and gentle goals stop pretending it is still luteal', () => {
    expect(tipKind(s, T)).toBe('steady');
    expect(isGentle(true, s.cycle, T)).toBe(false);
  });
  it('one week late still counts as luteal', () => {
    expect(tipKind(user({ cycle: cyc([addDays(T, -35)]) }), T)).toBe('luteal');
  });
});

describe('tips fit her life stage', () => {
  const day15 = cyc([addDays(T, -14)]); // would be ovulation: HIIT
  it('pregnant: only gentle moves, and a hint to ask her doctor', () => {
    const k = tipKind(user({ lifeStage: 3, cycle: day15 }), T);
    expect(k).toBe('pregnant');
    expect(workoutsFor(k).map((w) => w.intensity)).toEqual(['Very low', 'Very low']);
    expect(whyMove(k)).toMatch(/doctor or midwife/);
  });
  it('pill, pregnancy or no period yet: no period claims', () => {
    for (const s of [user({ lifeStage: 1, cycle: day15 }), user({ lifeStage: 3, cycle: day15 }), user()]) {
      const k = tipKind(s, T);
      const words = [skinFor(k).text, mealFor(k).why, mealFor(k).short, whyMove(k)].join(' ');
      expect(words).not.toMatch(/period|peak|rising/i);
    }
  });
  it('natural cycle keeps the approved phase tips', () => {
    expect(workoutsFor(tipKind(user({ cycle: day15 }), T))[0].title).toBe('HIIT intervals');
  });
  it('gentle goals rest when phases do not apply', () => {
    expect(gentleOn({ gentle: true, lifeStage: 3 })).toBe(false);
    expect(gentleOn({ gentle: true, lifeStage: 0 })).toBe(true);
  });
  it('the new stretch adds up and can be found again in the log', () => {
    expect(STRETCH.moves.reduce((a, m) => a + m.sec, 0) / 60).toBe(STRETCH.min);
    expect(workoutById('ste-b')).toBe(STRETCH);
  });
});

describe('reminders', () => {
  const all = { period: true, fertile: true, daily: true, workout: true, dailyTime: '20:00', periodTime: '09:00', fertileTime: '09:00', workoutTime: '08:00' };
  it('opening the app early on the day keeps today’s reminder', () => {
    const s = user({ reminders: all, cycle: cyc([addDays(T, -26)]) }); // reminder is due today at 09:00
    expect(plan(s, '07:30').some((p) => p.id === 'period' && p.date === T)).toBe(true);
    expect(plan(s, '09:30').some((p) => p.id === 'period')).toBe(false);
  });
  it('never plans a date in the past, even when very late', () => {
    const s = user({ reminders: all, cycle: cyc(['2026-09-01']) });
    for (const p of plan(s, '12:00')) if (p.date) expect(p.date >= T).toBe(true);
    expect(plan(s, '12:00').map((p) => p.id)).toEqual(expect.arrayContaining(['fertile', 'daily', 'workout']));
  });
});

describe('to-dos', () => {
  const x = (id: string, due?: string, doneOn?: string) => ({ id, t: id, e: 'Low' as const, due, done: !!doneOn, doneOn });
  it('Upcoming is sorted by day and hides tasks finished earlier', () => {
    const list = [x('later', '2026-12-18'), x('sooner', '2026-12-10'), x('old', '2026-12-13', '2026-12-06'), x('justnow', '2026-12-11', T)];
    expect(todoTab(list, 1, T).map((t) => t.id)).toEqual(['sooner', 'justnow', 'later']);
  });
});

describe('her data stays safe', () => {
  afterEach(() => jest.restoreAllMocks());
  it('if the phone cannot open the storage, the app does not start empty over it', async () => {
    jest.spyOn(storage, 'load').mockRejectedValue(new Error('locked'));
    const save = jest.spyOn(storage, 'save');
    await expect(loadSaved(T, 2, 1)).rejects.toThrow('locked');
    expect(save).not.toHaveBeenCalled();
  });
  it('a short hiccup is retried', async () => {
    jest.spyOn(storage, 'load').mockRejectedValueOnce(new Error('busy')).mockResolvedValue(null as never);
    await expect(loadSaved(T, 3, 1)).resolves.toMatchObject({ onboarded: false });
  });
  it('the export has every day she logged anything', () => {
    let s = user({ cycle: cyc([addDays(T, -20)]) });
    s = reducer(s, { type: 'skinSave', date: '2026-12-01', entry: { rate: 3, zones: ['chin'], notes: ['Oily'] } });
    s = reducer(s, { type: 'habit', id: 'journal', value: 1, date: '2026-12-02' });
    s = reducer(s, { type: 'addActivity', date: '2026-12-03', activity: { id: 'a', kind: 'walk', min: 40 } });
    const csv = buildCsv(s);
    expect(csv).toMatch(/2026-12-01,.*good,Chin,Oily/);
    expect(csv).toMatch(/2026-12-02,.*1 of 5/);
    expect(csv).toMatch(/2026-12-03,.*,40,/);
  });
  it('demo export still works', () => { expect(buildCsv(demoState()).split('\n').length).toBeGreaterThan(20); });
});

describe('names and languages', () => {
  afterAll(() => setLang('en'));
  it('first letter works with spaces and emoji', () => {
    expect([initial(' anna'), initial('🌸 Mia'), initial('  '), initial('')]).toEqual(['A', '🌸', '·', '·']);
  });
  it('her own words are not translated in messages', () => {
    setLang('de');
    expect(tr('“Journal” deleted')).toBe('„Journal“ gelöscht');
    expect(tr('On my period')).toBe('Periode läuft');
  });
});
