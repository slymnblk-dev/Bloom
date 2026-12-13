import { monthCells, weekOf } from '@/lib/habits';
import { reducer, demoState } from '@/state/store';

describe('habit grid days', () => {
  it('week runs Monday to Sunday around today', () => {
    expect(weekOf('2026-12-09')).toEqual(['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13']);
    expect(weekOf('2026-12-13')[0]).toBe('2026-12-07'); // Sunday stays in the same week
    expect(weekOf('2027-01-01')[0]).toBe('2026-12-28'); // crosses the year
  });
  it('month starts on the right weekday and fills full rows', () => {
    const c = monthCells('2026-12-09');
    expect(c[0]).toBeNull(); // 1 Dec 2026 is a Tuesday
    expect(c[1]).toBe('2026-12-01');
    expect(c.filter(Boolean).length).toBe(31);
    expect(c.length % 7).toBe(0);
    expect(monthCells('2027-02-10').filter(Boolean).length).toBe(28);
  });
  it('a past square ticks that day only', () => {
    const s = reducer(demoState({ demo: 'luteal' }), { type: 'habit', id: 'journal', value: 1, date: '2026-12-02' });
    expect(s.habitLog['2026-12-02'].journal).toBe(1);
  });
});
