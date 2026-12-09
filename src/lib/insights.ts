// Insights from her own logs: cycle lengths, period length, energy pattern.
import { CycleData, Phase, cycleInfo, periodLengthFor, MIN_CYCLE, MAX_CYCLE } from './cycle';
import { ISODate, MONTHS, diffDays, parts } from './dates';
import { phaseOnDate } from './phaseOnDate';
import type { DayLog } from '@/state/store';

export interface Insights { cycles: { m: string; len: number; period: number }[]; avg: number; min: number; max: number; avgPeriod: number; steady: boolean; energyPhase: Phase | null; done: number }

export function insights(c: CycleData, logs: Record<ISODate, DayLog>): Insights {
  const s = [...new Set(c.periodStarts)].sort();
  const cycles: Insights['cycles'] = [];
  for (let i = 1; i < s.length; i++) {
    const len = diffDays(s[i - 1], s[i]);
    if (len >= MIN_CYCLE && len <= MAX_CYCLE) cycles.push({ m: MONTHS[parts(s[i - 1]).m].slice(0, 3), len, period: periodLengthFor(c, s[i - 1]) });
  }
  const last = cycles.slice(-6);
  const lens = last.map((x) => x.len);
  const avg = lens.length ? Math.round(lens.reduce((a, b) => a + b, 0) / lens.length) : c.settings.cycleLength;
  const per = last.map((x) => x.period);
  const count: Partial<Record<Phase, number>> = {};
  for (const [d, l] of Object.entries(logs)) {
    if (!l.tracked?.Energy) continue;
    const p = phaseOnDate(c, d);
    if (p) count[p] = (count[p] ?? 0) + 1;
  }
  const top = (Object.entries(count) as [Phase, number][]).sort((a, b) => b[1] - a[1])[0];
  return {
    cycles: last, avg, min: lens.length ? Math.min(...lens) : avg, max: lens.length ? Math.max(...lens) : avg,
    avgPeriod: per.length ? Math.round(per.reduce((a, b) => a + b, 0) / per.length) : c.settings.periodLength,
    steady: lens.length ? Math.max(...lens) - Math.min(...lens) <= 4 : true,
    energyPhase: top && top[1] >= 3 ? top[0] : null,
    done: cycles.length,
  };
}
