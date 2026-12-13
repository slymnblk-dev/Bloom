import { reducer, demoState, freshState } from '@/state/store';
import { pickDay } from '@/state/useDay';
import { habitsOn, mealOn, moveOn } from '@/lib/daySummary';
import { deserialize, serialize } from '@/state/persist';
import { tr, setLang } from '@/i18n';

const base = () => demoState({ demo: 'luteal' }); // today = 2026-12-09
const Y = '2026-12-08';

describe('which day a screen edits', () => {
  it('past dates are used; future, empty or broken ones fall back to today', () => {
    expect(pickDay(Y, '2026-12-09')).toBe(Y);
    expect(pickDay('2026-12-20', '2026-12-09')).toBe('2026-12-09');
    expect(pickDay(undefined, '2026-12-09')).toBe('2026-12-09');
    expect(pickDay('yesterday', '2026-12-09')).toBe('2026-12-09');
    expect(pickDay(['2026-12-01', 'x'], '2026-12-09')).toBe('2026-12-01');
  });
});

describe('habits on a past day', () => {
  it('ticking yesterday saves on yesterday, not today', () => {
    const s0 = base();
    const s = reducer(s0, { type: 'habit', id: 'journal', value: 1, date: Y });
    expect(s.habitLog[Y].journal).toBe(1);
    expect(s.habitLog[s.today]).toBe(s0.habitLog[s.today]);
  });
  it('a future date is never written', () => {
    const s = reducer(base(), { type: 'habit', id: 'journal', value: 1, date: '2026-12-20' });
    expect(s.habitLog['2026-12-20']).toBeUndefined();
  });
  it('day summary counts that day', () => {
    let s = reducer(base(), { type: 'habit', id: 'journal', value: 1, date: '2026-11-01' });
    expect(habitsOn(s, '2026-11-01').done).toBeGreaterThanOrEqual(1);
    expect(habitsOn(s, '2026-11-01').total).toBe(s.habits.length);
  });
});

describe('food on a past day', () => {
  it('saves on that day and follows that day’s phase', () => {
    const s = reducer(base(), { type: 'food', i: 1, date: Y });
    expect(s.foodDone[Y]).toEqual([1]);
    expect(mealOn(s, Y).done).toBe(1);
    // Period days show a different meal than luteal days.
    const startDay = [...s.cycle.periodStarts].sort().pop()!;
    expect(mealOn(s, startDay).meal.title).not.toBe(mealOn(s, s.today).meal.title);
  });
});

describe('movement: own activities + undo a workout', () => {
  it('adds and removes her own activity, minutes add up with Bloom workouts', () => {
    let s = reducer(base(), { type: 'workoutDone', id: 'lut-a', date: Y }); // 25 min
    s = reducer(s, { type: 'addActivity', date: Y, activity: { id: 'a1', kind: 'walk', min: 30 } });
    expect(moveOn(s, Y)).toEqual({ count: 2, min: 55 });
    s = reducer(s, { type: 'removeActivity', date: Y, id: 'a1' });
    s = reducer(s, { type: 'unWorkout', date: Y, index: 0 });
    expect(moveOn(s, Y)).toEqual({ count: 0, min: 0 });
  });
  it('no activities in the future', () => {
    const s = reducer(base(), { type: 'addActivity', date: '2026-12-20', activity: { id: 'a', kind: 'run', min: 20 } });
    expect(s.activities['2026-12-20']).toBeUndefined();
  });
  it('skin diary saves on the picked day', () => {
    const s = reducer(base(), { type: 'skinSave', date: Y, entry: { rate: 3, zones: [], notes: [] } });
    expect(s.skin[Y].rate).toBe(3);
  });
});

describe('saved data from older versions', () => {
  it('opens with no activities field and keeps everything else', () => {
    const s = base();
    const raw = JSON.parse(serialize(s));
    delete raw.data.activities;
    const back = deserialize(JSON.stringify(raw), s.today, freshState(s.today))!;
    expect(back.activities).toEqual({});
    expect(back.habits.length).toBe(s.habits.length);
  });
});

describe('German for past days', () => {
  afterAll(() => setLang('en'));
  it('translates the new words', () => {
    setLang('de');
    expect(tr('Back to calendar')).toBe('Zurück zum Kalender');
    expect(tr('3 of 5 done')).toBe('3 von 5 erledigt');
    expect(tr('30 min logged today')).toBe('Heute 30 Min. eingetragen');
    expect(tr('Log your own activity')).toBe('Eigene Aktivität eintragen');
  });
});
