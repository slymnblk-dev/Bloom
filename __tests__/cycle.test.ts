import { applyPeriodLog, averageCycleLength, cycleInfo, dayMark, defaultMode, phaseForDay, CycleData } from '@/lib/cycle';
import { heroLine, periodChip } from '@/lib/content';
import { addDays, diffDays, longDay, shortDay, weekStart } from '@/lib/dates';

const base = (starts: string[], ends: string[] = []): CycleData => ({ periodStarts: starts, periodEnds: ends, settings: { cycleLength: 28, periodLength: 5 } });
const MIA = base(['2026-09-22', '2026-10-20', '2026-11-17']);

describe('dates', () => {
  it('adds and diffs across months and years', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02');
    expect(diffDays('2026-11-17', '2026-12-09')).toBe(22);
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29'); // leap year
  });
  it('formats like the design', () => {
    expect(longDay('2026-12-09')).toBe('Wednesday, 9 December');
    expect(shortDay('2026-12-09')).toBe('Wed, 9 December');
    expect(weekStart('2026-12-09')).toBe('2026-12-07');
    expect(weekStart('2026-12-13')).toBe('2026-12-07'); // Sunday belongs to the same week
  });
});

describe('phases', () => {
  it('matches the prototype bar for a 28-day cycle', () => {
    const p = (d: number) => phaseForDay(d, 28, 5);
    expect([1, 5].map(p)).toEqual(['period', 'period']);
    expect([6, 13].map(p)).toEqual(['follicular', 'follicular']);
    expect([14, 16].map(p)).toEqual(['ovulation', 'ovulation']);
    expect([17, 28].map(p)).toEqual(['luteal', 'luteal']);
  });
  it('keeps a follicular day on short cycles', () => {
    expect(phaseForDay(6, 21, 5)).toBe('follicular');
    expect(phaseForDay(7, 21, 5)).toBe('ovulation');
  });
});

describe('cycleInfo', () => {
  it('Mia on 9 Dec is luteal day 23, period in 6 days (prototype Main)', () => {
    const i = cycleInfo(MIA, '2026-12-09')!;
    expect(i.day).toBe(23);
    expect(i.phase).toBe('luteal');
    expect(i.nextPeriod).toBe('2026-12-15');
    expect(heroLine(i)).toBe('Period in 6 days · energy may dip');
    expect(periodChip(i)).toBe('Period in 6 days');
  });
  it('returns null before any period is logged', () => {
    expect(cycleInfo(base([]), '2026-12-09')).toBeNull();
  });
  it('ignores future starts', () => {
    expect(cycleInfo(base(['2026-12-20']), '2026-12-09')).toBeNull();
  });
  it('handles a late period', () => {
    const i = cycleInfo(MIA, '2026-12-17')!;
    expect(i.late).toBe(true);
    expect(heroLine(i)).toBe('Period 2 days late · log it when it starts');
  });
  it('learns her real cycle length and skips odd gaps', () => {
    expect(averageCycleLength(['2026-01-01', '2026-01-31', '2026-03-02'], 28)).toBe(30);
    expect(averageCycleLength(['2026-01-01', '2026-01-05', '2026-01-31'], 28)).toBe(26); // 4-day gap ignored
    expect(averageCycleLength(['2026-01-01'], 28)).toBe(28);
  });
  it('writes the period-phase line from her period length', () => {
    const i = cycleInfo(base(['2026-12-08']), '2026-12-09')!;
    expect(heroLine(i)).toBe('Day 2 of 5 · rest is productive');
  });
});

describe('calendar marks', () => {
  it('matches the December board: fertile 1-2, predicted 15-19, Nov period 17-21', () => {
    const m = (d: string) => dayMark(MIA, d, '2026-12-09');
    expect(m('2026-11-17')).toBe('period');
    expect(m('2026-11-21')).toBe('period');
    expect(m('2026-11-22')).toBeNull();
    expect(m('2026-12-01')).toBe('fertile');
    expect(m('2026-12-02')).toBe('fertile');
    expect(m('2026-12-03')).toBeNull();
    expect(['2026-12-15', '2026-12-19'].map(m)).toEqual(['predicted', 'predicted']);
    expect(m('2026-12-20')).toBeNull();
    expect(m('2027-01-12')).toBe('predicted');
  });
  it('uses a logged end date for the period length', () => {
    const d = base(['2026-11-17'], ['2026-11-19']);
    expect(dayMark(d, '2026-11-19', '2026-12-09')).toBe('period');
    expect(dayMark(d, '2026-11-20', '2026-12-09')).toBeNull();
  });
});

describe('logging a period', () => {
  it('starting a period moves predictions', () => {
    const d = applyPeriodLog(MIA, '2026-12-09', 0);
    const i = cycleInfo(d, '2026-12-09')!;
    expect(i.day).toBe(1);
    expect(i.phase).toBe('period');
  });
  it('does not double-count the same period', () => {
    const once = applyPeriodLog(MIA, '2026-12-09', 0);
    expect(applyPeriodLog(once, '2026-12-11', 0)).toBe(once);
  });
  it('an earlier start replaces a start logged a few days later', () => {
    const late = applyPeriodLog(MIA, '2026-12-11', 0);
    const fixed = applyPeriodLog(late, '2026-12-09', 0);
    expect(fixed.periodStarts).toEqual(['2026-09-22', '2026-10-20', '2026-11-17', '2026-12-09']);
  });
  it('ending a period records its length', () => {
    const d = applyPeriodLog(applyPeriodLog(MIA, '2026-12-09', 0), '2026-12-12', 1);
    expect(cycleInfo(d, '2026-12-13')!.periodLength).toBe(4);
  });
  it('"No period" changes nothing', () => {
    expect(applyPeriodLog(MIA, '2026-12-09', 2)).toBe(MIA);
  });
  it('picks a smart default on the Log screen', () => {
    expect(defaultMode(MIA, '2026-12-09')).toBe(2); // mid-cycle
    expect(defaultMode(MIA, '2026-12-14')).toBe(2); // due tomorrow: she decides, a mood log must not start it
    expect(defaultMode(MIA, '2026-12-18')).toBe(2); // late
    expect(defaultMode(base([]), '2026-12-09')).toBe(2); // nothing logged yet
    const inP = base(['2026-12-08']);
    expect(defaultMode(inP, '2026-12-08')).toBe(0); // first day again
    expect(defaultMode(inP, '2026-12-09')).toBe(0); // on her period: never "ended" by itself
    expect(defaultMode(base(['2026-12-08'], ['2026-12-11']), '2026-12-11')).toBe(1); // the day she ended it
  });
});
