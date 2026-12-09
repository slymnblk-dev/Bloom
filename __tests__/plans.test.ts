import { MEALS, WORKOUTS } from '@/lib/plans';
import { PHASES } from '@/lib/content';
import { insights } from '@/lib/insights';
import { demoState, freshState } from '@/state/store';
import type { Phase } from '@/lib/cycle';

const PH: Phase[] = ['period', 'follicular', 'ovulation', 'luteal'];

describe('workouts + food', () => {
  it('Today’s ritual cards match the Workouts and Food screens for every phase', () => {
    for (const p of PH) {
      expect(WORKOUTS[p][0].title).toBe(PHASES[p].move[0]);
      expect(MEALS[p].title).toBe(PHASES[p].eat[0].replace('&amp;', '&'));
    }
  });
  it('move minutes add up to the workout length', () => {
    for (const p of PH) for (const w of WORKOUTS[p]) expect(w.moves.reduce((a, m) => a + m.sec, 0) / 60).toBe(w.min);
  });
  it('luteal Pilates matches the prototype', () => {
    expect(WORKOUTS.luteal[0].moves.map((m) => m.name)).toEqual(['Breathing + warm-up', 'Pelvic tilts', 'Glute bridge', 'Side-lying leg lifts', 'Child’s pose stretch']);
  });
});

describe('insights', () => {
  it('reads her finished cycles', () => {
    const i = insights(demoState().cycle, demoState().logs);
    expect(i.done).toBe(2);
    expect(i.avg).toBe(28);
    expect(i.cycles.map((c) => c.m)).toEqual(['Sep', 'Oct']);
    expect(i.energyPhase).toBe('follicular');
  });
  it('waits for 2 full cycles', () => {
    expect(insights(demoState({ cycles: '1' }).cycle, {}).done).toBe(1);
    expect(insights(freshState('2026-12-09').cycle, {}).done).toBe(0);
  });
  it('no energy pattern from too few logs', () => {
    expect(insights(demoState().cycle, {}).energyPhase).toBeNull();
  });
});
