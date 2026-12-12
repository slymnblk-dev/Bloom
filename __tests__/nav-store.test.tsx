import { areaList, keyDates } from '@/lib/areas';
import { demoState, reducer } from '@/state/store';
import { cycleInfo } from '@/lib/cycle';

const ALL = { work: true, food: true, skin: true, mood: true, habit: true, todo: true, ins: true };

describe('Today areas (G design)', () => {
  it('Cycle first, then her spaces in a fixed order', () => {
    expect(areaList(ALL)).toEqual(['cycle', 'skin', 'move', 'eat', 'habit', 'todo']);
  });
  it('turning a space off removes its area', () => {
    expect(areaList({ ...ALL, skin: false, todo: false })).toEqual(['cycle', 'move', 'eat', 'habit']);
  });
  it('Cycle can never be removed', () => {
    const none = { work: false, food: false, skin: false, mood: false, habit: false, todo: false, ins: false };
    expect(areaList(none)).toEqual(['cycle']);
  });
  it('next period and fertile days match the prototype (Dec 15, Dec 28-30)', () => {
    const s = demoState({ demo: 'luteal' });
    const k = keyDates(cycleInfo(s.cycle, s.today)!, s.today);
    expect(k.next).toBe('2026-12-15');
    expect(k.fertile).toEqual(['2026-12-28', '2026-12-30']);
  });
  it('fertile window still ahead in this cycle is shown first', () => {
    const s = demoState({ demo: 'follicular' });
    const i = cycleInfo(s.cycle, s.today)!;
    const k = keyDates(i, s.today);
    expect(k.fertile[1] >= s.today).toBe(true);
    expect(k.fertile[0] < i.nextPeriod).toBe(true);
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
