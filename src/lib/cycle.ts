// On-device cycle engine. Pure functions only, so every rule is unit tested.
// These are estimates for wellbeing tips, never contraception or medical advice.
import { ISODate, addDays, diffDays } from './dates';

export type Phase = 'period' | 'follicular' | 'ovulation' | 'luteal';

export interface CycleSettings {
  cycleLength: number; // her usual length, from onboarding
  periodLength: number;
}

export interface CycleData {
  periodStarts: ISODate[]; // logged first days, any order
  periodEnds: ISODate[]; // logged last days, any order
  settings: CycleSettings;
}

export const MIN_CYCLE = 15;
export const MAX_CYCLE = 60;

function sorted(list: ISODate[]): ISODate[] {
  return [...new Set(list)].sort();
}

/** Average of her last (up to 6) real cycles. Odd gaps (<15 or >60 days) are ignored. */
export function averageCycleLength(starts: ISODate[], fallback: number): number {
  const s = sorted(starts);
  const gaps: number[] = [];
  for (let i = 1; i < s.length; i++) {
    const g = diffDays(s[i - 1], s[i]);
    if (g >= MIN_CYCLE && g <= MAX_CYCLE) gaps.push(g);
  }
  const recent = gaps.slice(-6);
  if (!recent.length) return fallback;
  return Math.round(recent.reduce((a, b) => a + b, 0) / recent.length);
}

/** Day of the predicted ovulation phase start (1-based cycle day). */
export function ovulationDay(cycleLength: number, periodLength: number): number {
  return Math.max(periodLength + 1, cycleLength - 14);
}

/** Phase for a 1-based cycle day. Matches the design: period, follicular, 3 ovulation days, luteal. */
export function phaseForDay(day: number, cycleLength: number, periodLength: number): Phase {
  const ov = ovulationDay(cycleLength, periodLength);
  if (day <= periodLength) return 'period';
  if (day < ov) return 'follicular';
  if (day <= ov + 2) return 'ovulation';
  return 'luteal';
}

/** Length of the period that started on `start` (uses a logged end when there is one). */
export function periodLengthFor(data: CycleData, start: ISODate): number {
  const ends = sorted(data.periodEnds).filter((e) => e >= start && diffDays(start, e) < 14);
  if (ends.length) return diffDays(start, ends[0]) + 1;
  return data.settings.periodLength;
}

export interface CycleInfo {
  day: number; // cycle day today (1-based)
  phase: Phase;
  cycleLength: number;
  periodLength: number;
  lastStart: ISODate;
  nextPeriod: ISODate;
  daysUntilPeriod: number; // 0 = due today, negative = late
  late: boolean;
  ovulationDay: number;
}

/** Everything the Today screen needs. Null when she has not logged a period yet. */
export function cycleInfo(data: CycleData, today: ISODate): CycleInfo | null {
  const past = sorted(data.periodStarts).filter((s) => s <= today);
  if (!past.length) return null;
  const lastStart = past[past.length - 1];
  const cycleLength = averageCycleLength(data.periodStarts, data.settings.cycleLength);
  const periodLength = periodLengthFor(data, lastStart);
  const day = diffDays(lastStart, today) + 1;
  const nextPeriod = addDays(lastStart, cycleLength);
  const daysUntilPeriod = diffDays(today, nextPeriod);
  const late = daysUntilPeriod < 0;
  const phase = late ? 'luteal' : phaseForDay(day, cycleLength, periodLength);
  return { day, phase, cycleLength, periodLength, lastStart, nextPeriod, daysUntilPeriod, late, ovulationDay: ovulationDay(cycleLength, periodLength) };
}

export type DayMark = 'period' | 'predicted' | 'fertile' | null;

/** What the calendar shows on a date: logged period, predicted period or fertile window. */
export function dayMark(data: CycleData, date: ISODate, today: ISODate, opt: { predict?: boolean; fertile?: boolean } = {}): DayMark {
  const predict = opt.predict ?? true, fertile = opt.fertile ?? true;
  const starts = sorted(data.periodStarts).filter((s) => s <= today);
  if (!starts.length) return null;
  const cycleLength = averageCycleLength(data.periodStarts, data.settings.cycleLength);
  const pl = data.settings.periodLength;
  // logged periods
  for (const s of starts) {
    const len = periodLengthFor(data, s);
    if (date >= s && diffDays(s, date) < len) {
      return date <= today ? 'period' : predict ? 'predicted' : null;
    }
  }
  // cycles: every logged one plus up to 12 predicted ones
  const last = starts[starts.length - 1];
  const cycleStarts = [...starts];
  for (let k = 1; k <= 12; k++) cycleStarts.push(addDays(last, cycleLength * k));
  const ov = ovulationDay(cycleLength, pl);
  for (const s of cycleStarts) {
    const d = diffDays(s, date) + 1;
    if (predict && s > last && d >= 1 && d <= pl && date > today) return 'predicted';
    if (fertile && (predict || s <= last) && d >= ov && d <= ov + 2) return 'fertile';
  }
  return null;
}

export type PeriodMode = 0 | 1 | 2; // started, ended, no period

/** Smart default for the Log screen, so she rarely has to change it. */
export function defaultMode(info: CycleInfo | null, data: CycleData, today: ISODate): PeriodMode {
  if (!info) return 0;
  const inPeriod = info.day <= info.periodLength + 2 && !data.periodEnds.some((e) => e >= info.lastStart && e <= today);
  if (inPeriod) return 1;
  // Only pre-pick "Period started" when it's really due (2 days or late):
  // + is the one log button, so a mood-only log must never start a period.
  if (info.daysUntilPeriod <= 2) return 0;
  return 2;
}

/** Applies a saved log to the cycle data. Returns new data, never mutates. */
export function applyPeriodLog(data: CycleData, date: ISODate, mode: PeriodMode): CycleData {
  if (mode === 0) {
    // Same period logged twice (within its length): keep the earlier start.
    const near = data.periodStarts.find((s) => s <= date && diffDays(s, date) < data.settings.periodLength);
    if (near) return data;
    // A start logged a few days before an existing one replaces it.
    const starts = data.periodStarts.filter((s) => !(s > date && diffDays(date, s) < data.settings.periodLength));
    return { ...data, periodStarts: sorted([...starts, date]) };
  }
  if (mode === 1) {
    const start = sorted(data.periodStarts).filter((s) => s <= date).pop();
    if (!start || diffDays(start, date) > 14) return data;
    const ends = data.periodEnds.filter((e) => !(e >= start && diffDays(start, e) <= 14));
    return { ...data, periodEnds: sorted([...ends, date]) };
  }
  return data;
}

/** Removes a period logged by mistake (its start and its logged end). */
export function removePeriod(data: CycleData, start: ISODate): CycleData {
  return {
    ...data,
    periodStarts: data.periodStarts.filter((s) => s !== start),
    periodEnds: data.periodEnds.filter((e) => !(e >= start && diffDays(start, e) <= 14)),
  };
}

/** The period that covers a date (for edits on the calendar), if any. */
export function periodStartCovering(data: CycleData, date: ISODate): ISODate | null {
  for (const s of [...data.periodStarts].sort().reverse()) {
    if (s <= date && diffDays(s, date) < periodLengthFor(data, s)) return s;
  }
  return null;
}
