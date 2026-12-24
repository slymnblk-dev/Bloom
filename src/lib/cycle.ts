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

/** A "period" tap this close to a logged start is the same period, never a new cycle. */
const SAME_PERIOD = 10;

/** The logged start this date still belongs to (even past the usual length), if any. */
export function recentStart(data: CycleData, date: ISODate): ISODate | null {
  return sorted(data.periodStarts).filter((s) => s <= date && diffDays(s, date) < SAME_PERIOD).pop() ?? null;
}

/**
 * What the Log screen pre-picks. Rule: + is the one log button, so saving a mood
 * must never start or end a period by itself. Only "on my period" is pre-picked
 * (it changes nothing in her cycle) while a logged period is running.
 */
export function defaultMode(data: CycleData, date: ISODate): PeriodMode {
  const covering = periodStartCovering(data, date);
  if (!covering) return 2;
  return data.periodEnds.includes(date) ? 1 : 0;
}

/** Applies a saved log to the cycle data. Returns new data, never mutates. */
export function applyPeriodLog(data: CycleData, date: ISODate, mode: PeriodMode): CycleData {
  if (mode === 0) {
    const near = recentStart(data, date);
    if (near) {
      if (diffDays(near, date) < periodLengthFor(data, near)) return data; // already inside it
      // Still bleeding after the usual (or logged) end: the period just gets longer.
      const ends = data.periodEnds.filter((e) => !(e >= near && diffDays(near, e) <= 14));
      return { ...data, periodEnds: sorted([...ends, date]) };
    }
    // A start logged a few days before an existing one replaces it.
    const starts = data.periodStarts.filter((s) => !(s > date && diffDays(date, s) < SAME_PERIOD));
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
