import { navTabs, suggestions } from '@/lib/nav';
import { demoState, reducer } from '@/state/store';
import { cycleInfo } from '@/lib/cycle';

const ALL = { work: true, food: true, skin: true, mood: true, habit: true, todo: true, ins: true };

describe('bottom bar', () => {
  it('shows Today, Calendar, Skin, Workouts, More by default (prototype nav)', () => {
    expect(navTabs(ALL)).toEqual(['today', 'cal', 'skin', 'work', 'more']);
  });
  it('never shows more than 5 slots', () => {
    expect(navTabs(ALL).length).toBeLessThanOrEqual(5);
  });
  it('adds a Spaces shortcut when fewer than 5 tabs', () => {
    const few = { ...ALL, skin: false, work: false, habit: false, todo: false, ins: false, food: false };
    expect(navTabs(few)).toEqual(['today', 'cal', 'grid']);
  });
  it('suggests spaces only when 3 or fewer are on', () => {
    expect(suggestions(ALL)).toBeNull();
    expect(suggestions({ ...ALL, food: false, habit: false, todo: false, ins: false })).toEqual(['habit', 'todo', 'food']);
  });
});

describe('store', () => {
  it('demos land on the prototype cycle days', () => {
    for (const [demo, day] of [['luteal', 23], ['period', 2], ['follicular', 9], ['ovulation', 14]] as const) {
      expect(cycleInfo(demoState({ demo }).cycle, '2026-12-09')!.day).toBe(day);
    }
  });
  it('saving "Period started" updates the cycle and keeps the log', () => {
    const s0 = demoState();
    const s1 = reducer(s0, { type: 'savePeriod', date: s0.today, mode: 0, flow: 2, symptoms: ['Cramps'], skin: ['Oily'] });
    expect(cycleInfo(s1.cycle, s1.today)!.day).toBe(1);
    expect(s1.logs[s1.today].flow).toBe(2);
  });
  it('mood and tracked chips are saved per day', () => {
    const s0 = demoState();
    const s1 = reducer(reducer(s0, { type: 'mood', date: '2026-12-08', mood: 3 }), { type: 'track', date: '2026-12-08', key: 'Energy' });
    expect(s1.logs['2026-12-08'].mood).toBe(3);
    expect(s1.logs['2026-12-08'].tracked.Energy).toBe(true);
    expect(s1.logs[s0.today]).toBe(s0.logs[s0.today]); // other days untouched
  });
});
