// Which local notifications to schedule. Pure, so it is unit tested.
// Lock-screen text stays discreet: it never says "period" or "fertile".
import { cycleInfo, ovulationDay } from './cycle';
import { ISODate, addDays } from './dates';
import type { AppState } from '@/state/store';
import { stageRules } from './lifeStage';

export interface Planned { id: string; title: string; body: string; date?: ISODate; time: string; daily: boolean }

export const COPY = {
  period: 'A gentle heads-up for the next few days. Maybe pack a little kit today.',
  fertile: 'A new phase starts today. Your tips just changed.',
  daily: 'Time for your 10-second check-in.',
  workout: 'Your workout for today is ready.',
};

/** "HH:MM" picked in the app; anything else falls back. */
export const okTime = (x: string | undefined, fallback: string) => (x && /^([01]\d|2[0-3]):[0-5]\d$/.test(x) ? x : fallback);

/** `now` ("HH:MM"): a reminder for today still counts until its time has passed. */
export function plan(s: AppState, now = '23:59'): Planned[] {
  const ahead = (d: ISODate, time: string) => d > s.today || (d === s.today && time > now);
  const out: Planned[] = [];
  const r = s.reminders;
  const i = cycleInfo(s.cycle, s.today);
  const rules = stageRules(s.lifeStage);
  if (r.period && rules.predict && i && !i.late) {
    const d = addDays(i.nextPeriod, -2);
    const time = okTime(r.periodTime, '09:00');
    if (ahead(d, time)) out.push({ id: 'period', title: 'Bloom', body: COPY.period, date: d, time, daily: false });
  }
  if (r.fertile && rules.fertile && i) {
    const ov = ovulationDay(i.cycleLength, i.periodLength);
    let d = addDays(i.lastStart, ov - 1);
    const time = okTime(r.fertileTime, '09:00');
    while (!ahead(d, time)) d = addDays(d, i.cycleLength); // never in the past, also when she is very late
    out.push({ id: 'fertile', title: 'Bloom', body: COPY.fertile, date: d, time, daily: false });
  }
  if (r.daily) out.push({ id: 'daily', title: 'Bloom', body: COPY.daily, time: okTime(r.dailyTime, '20:00'), daily: true });
  if (r.workout) out.push({ id: 'workout', title: 'Bloom', body: COPY.workout, time: okTime(r.workoutTime, '08:00'), daily: true });
  return out;
}

export const onCount = (r: AppState['reminders']) => [r.period, r.fertile, r.daily, r.workout].filter(Boolean).length;
