import { removePeriod, periodStartCovering, dayMark, cycleInfo, CycleData } from '@/lib/cycle';
import { heroLine, periodChip } from '@/lib/content';
import { stageRules } from '@/lib/lifeStage';
import { plan } from '@/lib/reminders';
import { reducer, demoState } from '@/state/store';

const data: CycleData = { periodStarts: ['2026-10-10', '2026-11-07', '2026-12-05'], periodEnds: ['2026-12-09'], settings: { cycleLength: 28, periodLength: 5 } };
const today = '2026-12-12';

describe('edit and remove periods', () => {
  it('removes a wrong period start and its end', () => {
    const d = removePeriod(data, '2026-12-05');
    expect(d.periodStarts).toEqual(['2026-10-10', '2026-11-07']);
    expect(d.periodEnds).toEqual([]);
  });
  it('keeps other periods untouched', () => {
    expect(removePeriod(data, '2026-10-10').periodEnds).toEqual(['2026-12-09']);
  });
  it('finds the period covering a day', () => {
    expect(periodStartCovering(data, '2026-12-07')).toBe('2026-12-05');
    expect(periodStartCovering(data, '2026-12-11')).toBeNull();
  });
  it('the store action removes it', () => {
    const s = { ...demoState({}), cycle: data };
    expect(reducer(s, { type: 'removePeriod', start: '2026-12-05' }).cycle.periodStarts).toHaveLength(2);
  });
  it('logs a past day', () => {
    const s = { ...demoState({}), cycle: removePeriod(data, '2026-12-05') };
    const n = reducer(s, { type: 'savePeriod', date: '2026-12-04', mode: 0, flow: 2, symptoms: [], skin: [] });
    expect(n.cycle.periodStarts).toContain('2026-12-04');
    expect(n.logs['2026-12-04']).toBeTruthy();
  });
});

describe('life stage', () => {
  it('hormonal and menopause hide the fertile window', () => {
    expect(stageRules(1).fertile).toBe(false);
    expect(stageRules(4).fertile).toBe(false);
    expect(stageRules(0).fertile).toBe(true);
  });
  it('pregnant pauses predictions on the calendar', () => {
    const r = stageRules(3);
    expect(dayMark(data, '2027-01-03', today, r)).toBeNull();
    expect(dayMark(data, '2027-01-03', today)).toBe('predicted');
    expect(dayMark(data, '2026-12-06', today, r)).toBe('period'); // logged days stay
  });
  it('no fertile marks without fertile window', () => {
    expect(dayMark(data, '2026-12-19', today)).toBe('fertile');
    expect(dayMark(data, '2026-12-19', today, stageRules(1))).toBeNull();
  });
  it('pregnant hero says paused', () => {
    expect(heroLine(cycleInfo(data, today)!, { stage: 3 })).toMatch(/paused/);
    expect(periodChip(cycleInfo(data, today)!, { stage: 3 })).toMatch(/paused/);
  });
  it('reminders skip period/fertile when they do not apply', () => {
    const base = { ...demoState({}), cycle: data, today, reminders: { period: true, fertile: true, daily: false, workout: false, dailyTime: '20:00' } };
    const kinds = (st: number) => plan({ ...base, lifeStage: st } as never).map((n: { id: string }) => n.id).join(',');
    expect(kinds(0)).toMatch(/period/);
    expect(kinds(3)).not.toMatch(/period|fertile/);
    expect(kinds(1)).not.toMatch(/fertile/);
  });
});

describe('irregular cycle', () => {
  it('says "about" for predictions', () => {
    const i = cycleInfo(data, '2026-12-25')!;
    expect(periodChip(i, { irregular: true })).toMatch(/about/);
    expect(periodChip(i)).not.toMatch(/about/);
  });
  it('no "late" alarm for irregular cycles', () => {
    const i = cycleInfo(data, '2027-01-06')!;
    expect(periodChip(i)).toMatch(/late/);
    expect(periodChip(i, { irregular: true })).toBe('Any day now');
  });
});
