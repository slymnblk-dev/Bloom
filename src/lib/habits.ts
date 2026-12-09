// Habits + to-dos logic. Pure + tested.
import { CycleData, cycleInfo } from './cycle';
import { ISODate, addDays } from './dates';

export type HabitIcon = 'water' | 'work' | 'pen' | 'skin' | 'moon' | 'habit';
export interface Habit { id: string; title: string; icon: HabitIcon; tint: 'lut' | 'foll' | 'ov' | 'period'; goal?: number; gentleGoal?: number; gentleTitle?: string }
export type HabitLog = Record<ISODate, Record<string, number>>; // 1 = done, or a count

export const HABIT_PATH: Record<HabitIcon, string> = {
  water: 'M7 3h10l-1.6 16.2A2 2 0 0 1 13.4 21h-2.8a2 2 0 0 1-2-1.8zM7.6 9h8.8',
  work: 'M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12',
  pen: 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4',
  skin: 'M12 3s6 6 6 11a6 6 0 0 1-12 0c0-5 6-11 6-11z',
  moon: 'M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z',
  habit: 'M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3',
};
export const FLAME = 'M12 22c4 0 7-3 7-7 0-4-3-6-4-9-1 2-2 3-4 3 0-2 0-4-2-6-1 4-4 6-4 11 0 5 3 8 7 8z';

export const DEMO_HABITS: Habit[] = [
  { id: 'water', title: 'Drink water', icon: 'water', tint: 'lut', goal: 8, gentleGoal: 6 },
  { id: 'stretch', title: 'Stretch 10 min', gentleTitle: 'Stretch 5 min', icon: 'work', tint: 'foll' },
  { id: 'journal', title: 'Journal', icon: 'pen', tint: 'ov' },
  { id: 'skin', title: 'Skin routine', icon: 'skin', tint: 'period' },
  { id: 'phone', title: 'Phone off by 23:00', icon: 'moon', tint: 'lut' },
];

/** Gentle days: luteal or period phase, when gentle mode is on. */
export function isGentle(on: boolean, c: CycleData, date: ISODate) {
  const i = cycleInfo(c, date);
  return on && !!i && (i.phase === 'luteal' || i.phase === 'period');
}

export const goalOf = (h: Habit, gentle: boolean) => (h.goal ? (gentle && h.gentleGoal ? h.gentleGoal : h.goal) : 1);
export const titleOf = (h: Habit, gentle: boolean) => (gentle && h.gentleTitle ? h.gentleTitle : h.title);
export const isDone = (h: Habit, log: HabitLog, date: ISODate, gentle: boolean) => (log[date]?.[h.id] ?? 0) >= goalOf(h, gentle);

/** Days in a row. Today counts once done; missed gentle days don't break it ("streaks stay safe"). */
export function streak(h: Habit, log: HabitLog, today: ISODate, gentleOn: boolean, c: CycleData): number {
  let n = 0;
  let d = isDone(h, log, today, isGentle(gentleOn, c, today)) ? today : addDays(today, -1);
  for (let k = 0; k < 400; k++, d = addDays(d, -1)) {
    const g = isGentle(gentleOn, c, d);
    if (isDone(h, log, d, g)) n++;
    else if (!g) break;
  }
  return n;
}

/** Mia's demo: streaks 12, 10, 5, 21, 3 like the prototype; today 3 of 5 done. */
export function demoHabitLog(today: ISODate): HabitLog {
  const log: HabitLog = {};
  const mark = (id: string, from: number, to: number, v = 1) => { for (let i = from; i <= to; i++) { const d = addDays(today, -i); (log[d] ??= {})[id] = v; } };
  mark('water', 0, 11, 8); mark('stretch', 0, 9); mark('journal', 1, 5); mark('skin', 0, 20); mark('phone', 1, 3);
  log[today].water = 6;
  return log;
}

// ---- To-dos ----
export type Energy = 'High' | 'Medium' | 'Low';
export interface Todo { id: string; t: string; e: Energy; due?: ISODate; done: boolean }

export function demoTodos(today: ISODate): Todo[] {
  const fri = addDays(today, 2), sat = addDays(today, 3);
  return [
    { id: 't1', t: 'Finish presentation slides', e: 'High', done: false },
    { id: 't2', t: 'Book dentist appointment', e: 'Low', done: false },
    { id: 't3', t: 'Reply to emails', e: 'Medium', done: true },
    { id: 't4', t: 'Call mom', e: 'Low', done: false },
    { id: 't5', t: 'Pay rent', e: 'Low', due: fri, done: false },
    { id: 't6', t: 'Plan weekend trip', e: 'Medium', due: sat, done: false },
    { id: 't7', t: 'Morning walk', e: 'Low', due: addDays(today, -1), done: true },
  ];
}

/** 0 Today (incl. overdue), 1 Upcoming, 2 Done. */
export function todoTab(list: Todo[], tab: 0 | 1 | 2, today: ISODate) {
  if (tab === 2) return list.filter((x) => x.done);
  if (tab === 1) return list.filter((x) => !!x.due && x.due > today);
  return list.filter((x) => (!x.due || x.due <= today) && (!x.done || !x.due || x.due === today));
}

export const ENERGY_TIP: Record<string, string> = {
  luteal: 'Lower-energy days. Do one big task early, keep the rest light.',
  period: 'Rest-first days. Pick one must-do and let the rest wait.',
  follicular: 'Energy is rising. A good time to start something big.',
  ovulation: 'Peak energy. Tackle the hardest task first.',
};
