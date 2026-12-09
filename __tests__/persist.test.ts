import { deserialize, serialize, SCHEMA } from '@/state/persist';
import { demoState, freshState, reducer } from '@/state/store';
import { cycleInfo } from '@/lib/cycle';

const TODAY = '2026-12-09';

describe('saving and loading', () => {
  it('round-trips everything except today', () => {
    const s = demoState();
    const back = deserialize(serialize(s), '2026-12-10', freshState('2026-12-10'))!;
    expect(back.today).toBe('2026-12-10'); // today always comes from the clock
    expect(back.cycle).toEqual(s.cycle);
    expect(back.logs).toEqual(s.logs);
    expect(back.name).toBe('Mia');
  });
  it('never stores today', () => {
    expect(JSON.parse(serialize(demoState())).data.today).toBeUndefined();
  });
  it('fills in fields added in later versions', () => {
    const old = JSON.stringify({ v: SCHEMA, data: { name: 'Ana', onboarded: true, cycle: { periodStarts: ['2026-12-01'] } } });
    const s = deserialize(old, TODAY, freshState(TODAY))!;
    expect(s.cycle.periodEnds).toEqual([]);
    expect(s.cycle.settings.cycleLength).toBe(28);
    expect(s.reminders.period).toBe(true);
    expect(s.avatar.style).toBe('long');
    expect(cycleInfo(s.cycle, TODAY)!.day).toBe(9);
  });
  it('rejects damaged or unknown data instead of crashing', () => {
    const fresh = freshState(TODAY);
    expect(deserialize('{bad json', TODAY, fresh)).toBeNull();
    expect(deserialize('"hello"', TODAY, fresh)).toBeNull();
    expect(deserialize(JSON.stringify({ v: SCHEMA + 1, data: {} }), TODAY, fresh)).toBeNull(); // from a newer app
    expect(deserialize(null, TODAY, fresh)).toBeNull();
  });
});

describe('onboarding', () => {
  it('a new user starts with onboarding and no data', () => {
    const s = freshState(TODAY);
    expect(s.onboarded).toBe(false);
    expect(cycleInfo(s.cycle, TODAY)).toBeNull();
  });
  it('setup saves the last period and cycle length', () => {
    const s = reducer(freshState(TODAY), { type: 'setCycle', lastStart: '2026-12-06', cycleLength: 30 });
    const i = cycleInfo(s.cycle, TODAY)!;
    expect(i.day).toBe(4);
    expect(i.cycleLength).toBe(30);
  });
  it('ignores a future date picked by mistake', () => {
    const s = reducer(freshState(TODAY), { type: 'setCycle', lastStart: '2026-12-20', cycleLength: 28 });
    expect(s.cycle.periodStarts).toEqual([]);
  });
  it('finishing turns on spaces for the goals she picked, and shows the first-day tip', () => {
    let s = reducer(freshState(TODAY), { type: 'patch', patch: { goals: ['Skin', 'Fitness', 'Energy'] } });
    s = reducer(s, { type: 'finishOnboarding' });
    expect(s.onboarded).toBe(true);
    expect(s.firstDay).toBe(true);
    expect(s.spaces).toMatchObject({ skin: true, work: true, food: false, mood: false });
  });
  it('finishing twice changes nothing', () => {
    const once = reducer(freshState(TODAY), { type: 'finishOnboarding' });
    expect(reducer(once, { type: 'finishOnboarding' })).toBe(once);
  });
  it('delete all data returns to a fresh start but keeps the theme', () => {
    const s = reducer({ ...demoState(), themeName: 'dark' }, { type: 'reset' });
    expect(s.onboarded).toBe(false);
    expect(s.cycle.periodStarts).toEqual([]);
    expect(s.logs).toEqual({});
    expect(s.themeName).toBe('dark');
  });
  it('a new day moves today forward', () => {
    const s = reducer(demoState(), { type: 'today', today: '2026-12-10' });
    expect(cycleInfo(s.cycle, s.today)!.day).toBe(24);
  });
});

describe('loading from storage', () => {
  const { storage } = require('@/state/storage.memory');
  const { loadSaved } = require('@/state/store');
  beforeEach(() => storage.clear());
  it('starts fresh when nothing is saved', async () => {
    expect((await loadSaved(TODAY)).onboarded).toBe(false);
  });
  it('loads what was saved', async () => {
    await storage.save(serialize(demoState()));
    expect((await loadSaved(TODAY)).name).toBe('Mia');
  });
  it('keeps damaged data aside (never deletes it) and starts fresh', async () => {
    await storage.save('{bad');
    const s = await loadSaved(TODAY);
    expect(s.onboarded).toBe(false);
    expect(Object.values(storage._dump())).toContain('{bad');
  });
});
