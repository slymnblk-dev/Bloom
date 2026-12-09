// Bottom bar rule from the prototype: max 5 slots. Today is always first.
// More than 5 tabs -> first 4 + More. Fewer than 5 -> add a Spaces shortcut.
export type SpaceKey = 'work' | 'food' | 'skin' | 'mood' | 'habit' | 'todo' | 'ins';
export type TabKey = 'today' | 'cal' | SpaceKey | 'more' | 'grid';

export const DEFAULT_ORDER: TabKey[] = ['today', 'cal', 'skin', 'work', 'habit', 'todo', 'ins', 'food'];

export const TAB_LABEL: Record<TabKey, string> = {
  today: 'Today', cal: 'Calendar', work: 'Workouts', food: 'Food', skin: 'Skin', mood: 'Mood',
  habit: 'Habits', todo: 'To-dos', ins: 'Insights', more: 'More spaces', grid: 'Spaces',
};

export function navTabs(spaces: Record<SpaceKey, boolean>, order: TabKey[] = DEFAULT_ORDER): TabKey[] {
  const tabs = order.filter((k) => k === 'today' || k === 'cal' || (k in spaces && spaces[k as SpaceKey]));
  let right: TabKey[] = tabs.length > 5 ? [...tabs.slice(1, 4), 'more'] : tabs.slice(1);
  if (tabs.length < 5) right = [...right, 'grid'];
  return ['today', ...right];
}

/** Spaces to suggest on Today when she has 3 or fewer turned on. */
export function suggestions(spaces: Record<SpaceKey, boolean>): SpaceKey[] | null {
  const optional: SpaceKey[] = ['work', 'food', 'skin', 'mood', 'habit', 'todo', 'ins'];
  if (optional.filter((k) => spaces[k]).length > 3) return null;
  const off: SpaceKey[] = (['skin', 'habit', 'work', 'todo', 'food', 'ins', 'mood'] as SpaceKey[]).filter((k) => !spaces[k]);
  return off.slice(0, 3);
}

/** Tabs in her order: what sits in the bar and what goes in More. */
export function barSplit(spaces: Record<SpaceKey, boolean>, order: TabKey[] = DEFAULT_ORDER) {
  const tabs = order.filter((k) => k === 'today' || k === 'cal' || (k in spaces && spaces[k as SpaceKey]));
  return tabs.length <= 5 ? { shown: tabs, more: [] as TabKey[] } : { shown: tabs.slice(0, 4), more: tabs.slice(4) };
}

/** Move a tab up/down; Today stays first. */
export function moveTab(order: TabKey[], k: TabKey, dir: -1 | 1): TabKey[] {
  const i = order.indexOf(k), j = i + dir;
  if (i < 1 || j < 1 || j >= order.length) return order;
  const o = order.slice();
  [o[i], o[j]] = [o[j], o[i]];
  return o;
}
