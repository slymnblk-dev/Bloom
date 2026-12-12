// Space keys (features she can turn on or off) and their names.
export type SpaceKey = 'work' | 'food' | 'skin' | 'mood' | 'habit' | 'todo' | 'ins';
export type TabKey = 'today' | 'cal' | SpaceKey | 'more' | 'grid';

export const TAB_LABEL: Record<TabKey, string> = {
  today: 'Today', cal: 'Calendar', work: 'Move', food: 'Eat', skin: 'Skin', mood: 'Mood',
  habit: 'Habits', todo: 'To-dos', ins: 'Insights', more: 'More spaces', grid: 'Spaces',
};
