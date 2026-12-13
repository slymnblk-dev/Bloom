// What she logged on one day, for the Calendar's "That day" tiles. Pure + tested.
import type { AppState } from '@/state/store';
import { phaseOnDate } from './phaseOnDate';
import { ISODate } from './dates';
import { isDone, isGentle } from './habits';
import { MEALS, WORKOUTS, Workout } from './plans';

export const workoutById = (id: string): Workout | undefined => Object.values(WORKOUTS).flat().find((w) => w.id === id);

export function habitsOn(s: AppState, day: ISODate) {
  const gentle = isGentle(s.gentle, s.cycle, day);
  return { done: s.habits.filter((h) => isDone(h, s.habitLog, day, gentle)).length, total: s.habits.length };
}

/** Minutes moved: Bloom workouts finished + her own activities. */
export function moveOn(s: AppState, day: ISODate) {
  const guided = (s.workoutLog[day] ?? []).map((id) => workoutById(id)?.min ?? 0);
  const own = (s.activities[day] ?? []).map((a) => a.min);
  return { count: guided.length + own.length, min: [...guided, ...own].reduce((a, b) => a + b, 0) };
}

/** The meal ideas shown that day follow that day's phase. */
export function mealOn(s: AppState, day: ISODate) {
  const meal = MEALS[phaseOnDate(s.cycle, day) ?? 'follicular'];
  return { meal, done: (s.foodDone[day] ?? []).length, total: meal.items.length };
}
