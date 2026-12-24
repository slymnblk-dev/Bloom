// What she logged on one day, for the Calendar's "That day" tiles. Pure + tested.
import type { AppState } from '@/state/store';
import { ISODate } from './dates';
import { isDone, isGentle } from './habits';
import { gentleOn } from './lifeStage';
import { mealFor, tipKind, workoutById } from './tips';

export { workoutById };

export function habitsOn(s: AppState, day: ISODate) {
  const gentle = isGentle(gentleOn(s), s.cycle, day);
  return { done: s.habits.filter((h) => isDone(h, s.habitLog, day, gentle)).length, total: s.habits.length };
}

/** Minutes moved: Bloom workouts finished + her own activities. */
export function moveOn(s: AppState, day: ISODate) {
  const guided = (s.workoutLog[day] ?? []).map((id) => workoutById(id)?.min ?? 0);
  const own = (s.activities[day] ?? []).map((a) => a.min);
  return { count: guided.length + own.length, min: [...guided, ...own].reduce((a, b) => a + b, 0) };
}

/** The meal ideas shown that day follow that day's tips. */
export function mealOn(s: AppState, day: ISODate) {
  const meal = mealFor(tipKind(s, day));
  return { meal, done: (s.foodDone[day] ?? []).length, total: meal.items.length };
}
