// Turns app state into text for storage and back. Versioned, so future updates
// can migrate old data instead of losing it. Pure functions: unit tested.
import type { AppState } from './store';
import type { ISODate } from '@/lib/dates';

export const SCHEMA = 1;

export function serialize(s: AppState): string {
  const { today, ...data } = s; // "today" always comes from the clock
  return JSON.stringify({ v: SCHEMA, data });
}

// Future: if (v < 2) data = { ...data, newField: default } etc.
function migrate(v: number, data: any): any {
  return data;
}

/** Saved text -> state. Unknown fields get defaults from `fresh`. Null if unreadable. */
export function deserialize(raw: string | null, today: ISODate, fresh: AppState): AppState | null {
  if (!raw) return null;
  try {
    const p = JSON.parse(raw);
    if (!p || typeof p !== 'object' || typeof p.v !== 'number' || p.v > SCHEMA || !p.data || typeof p.data !== 'object') return null;
    const d = migrate(p.v, p.data);
    return {
      ...fresh,
      ...d,
      today,
      cycle: { ...fresh.cycle, ...d.cycle, settings: { ...fresh.cycle.settings, ...d.cycle?.settings } },
      spaces: { ...fresh.spaces, ...d.spaces },
      avatar: { ...fresh.avatar, ...d.avatar },
      reminders: { ...fresh.reminders, ...d.reminders },
      logs: d.logs && typeof d.logs === 'object' ? d.logs : {},
      skin: d.skin && typeof d.skin === 'object' ? d.skin : {},
      shelf: Array.isArray(d.shelf) ? d.shelf : [],
      navOrder: Array.isArray(d.navOrder) && d.navOrder[0] === 'today' ? d.navOrder : fresh.navOrder,
      habits: Array.isArray(d.habits) ? d.habits : [],
      todos: Array.isArray(d.todos) ? d.todos : [],
    };
  } catch {
    return null;
  }
}
