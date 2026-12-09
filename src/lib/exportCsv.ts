// "Export my data": every day with a log, plus period starts/ends, as CSV.
import type { AppState } from '@/state/store';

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
  const dates = [...new Set([...Object.keys(s.logs), ...starts, ...ends])].sort();
  const rows = [['date', 'period_started', 'period_ended', 'flow', 'mood', 'tracked', 'symptoms', 'skin', 'note']];
  for (const d of dates) {
    const l = s.logs[d];
    rows.push([
      d, starts.has(d) ? 'yes' : '', ends.has(d) ? 'yes' : '',
      l?.flow != null ? FLOWS[l.flow] : '', l?.mood != null ? MOODS[l.mood] : '',
      l ? Object.entries(l.tracked).filter(([, on]) => on).map(([k]) => k).join('; ') : '',
      l?.symptoms.join('; ') ?? '', l?.skin.join('; ') ?? '', l?.note ?? '',
    ]);
  }
  return rows.map((r) => r.map(cell).join(',')).join('\n') + '\n';
}
