// Today shows one area at a time. Cycle is always first; the rest follow
// the spaces she has turned on.
import type { SpaceKey } from './nav';
import type { CycleInfo } from './cycle';
import { ISODate, addDays } from './dates';

export type Area = 'cycle' | 'skin' | 'move' | 'eat' | 'habit' | 'todo';
export const AREA_LABEL: Record<Area, string> = { cycle: 'Cycle', skin: 'Skin', move: 'Move', eat: 'Eat', habit: 'Habits', todo: 'To-dos' };
const FROM_SPACE: [SpaceKey, Area][] = [['skin', 'skin'], ['work', 'move'], ['food', 'eat'], ['habit', 'habit'], ['todo', 'todo']];

export function areaList(spaces: Record<SpaceKey, boolean>): Area[] {
  return ['cycle', ...FROM_SPACE.filter(([k]) => spaces[k]).map(([, a]) => a)];
}

/** Next period start and the next fertile window that hasn't ended yet. */
export function keyDates(info: CycleInfo, today: ISODate): { next: ISODate; fertile: [ISODate, ISODate] } {
  const next = info.nextPeriod;
  let start = addDays(info.lastStart, info.ovulationDay - 1);
  // Also right when she is very late: keep moving on until it's not in the past.
  while (addDays(start, 2) < today) start = addDays(start, info.cycleLength);
  return { next, fertile: [start, addDays(start, 2)] };
}
