import { CycleData, Phase, averageCycleLength, periodLengthFor, phaseForDay } from './cycle';
import { ISODate, diffDays } from './dates';

/** Phase on a past date, from the period that started before it. */
export function phaseOnDate(c: CycleData, date: ISODate): Phase | null {
  const s = [...c.periodStarts].sort().filter((x) => x <= date).pop();
  if (!s) return null;
  const L = averageCycleLength(c.periodStarts, c.settings.cycleLength);
  const d = diffDays(s, date) + 1;
  return d > L ? 'luteal' : phaseForDay(d, L, periodLengthFor(c, s));
}
