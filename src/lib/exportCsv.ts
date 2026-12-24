// "Export my data": one row per day with everything she logged, as CSV.
import type { AppState } from '@/state/store';
import { habitsOn, mealOn, moveOn } from './daySummary';
import { RATES, ZONES } from './skin';

const MOODS = ['low', 'meh', 'okay', 'good', 'great'];
const FLOWS = ['spotting', 'light', 'medium', 'heavy'];

/** CSV cell: quotes when needed, and neutralises spreadsheet formulas (=, +, -, @). */
export function cell(v: string): string {
  let s = v ?? '';
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

export function buildCsv(s: AppState): string {
  const starts = new Set(s.cycle.periodStarts), ends = new Set(s.cycle.periodEnds);
  const has = (o: Record<string, unknown[]>) => Object.keys(o).filter((d) => o[d]?.length);
  const ticked = Object.keys(s.habitLog).filter((d) => Object.values(s.habitLog[d]).some((v) => v > 0));
  const dates = [...new Set([...Object.keys(s.logs), ...starts, ...ends, ...Object.keys(s.skin), ...ticked, ...has(s.workoutLog), ...has(s.activities), ...has(s.foodDone)])].sort();
  const rows = [['date', 'period_started', 'period_ended', 'flow', 'mood', 'high_energy', 'symptoms', 'skin', 'note', 'skin_diary', 'skin_spots', 'skin_notes', 'habits_done', 'active_minutes', 'food_tried']];
  for (const d of dates) {
    const l = s.logs[d], k = s.skin[d], food = (s.foodDone[d] ?? []).map((i) => mealOn(s, d).meal.items[i]?.[0]).filter(Boolean);
    const move = moveOn(s, d);
    rows.push([
      d, starts.has(d) ? 'yes' : '', ends.has(d) ? 'yes' : '',
      l?.flow != null ? FLOWS[l.flow] : '', l?.mood != null ? MOODS[l.mood] : '', l?.tracked.Energy ? 'yes' : '',
      l?.symptoms.join('; ') ?? '', l?.skin.join('; ') ?? '', l?.note ?? '',
      k?.rate != null ? RATES[k.rate][0].toLowerCase() : '', k?.zones.map((z) => ZONES.find(([x]) => x === z)?.[1] ?? z).join('; ') ?? '', k?.notes.join('; ') ?? '',
      ticked.includes(d) ? `${habitsOn(s, d).done} of ${habitsOn(s, d).total}` : '', move.count ? String(move.min) : '', food.join('; '),
    ]);
  }
  return rows.map((r) => r.map(cell).join(',')).join('\n') + '\n';
}
