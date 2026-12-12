import { DEMO_HABITS, goalOf, isGentle, streak, todoTab, demoTodos } from '@/lib/habits';
import { demoState, reducer } from '@/state/store';
import { addDays } from '@/lib/dates';

const s = demoState();

describe('bottom bar', () => {
  it('is no longer customizable: no order saved in the app state', () => {
    expect('navOrder' in s).toBe(false);
  });
});

describe('habits', () => {
  const water = DEMO_HABITS[0];
  it('streaks match the prototype (12, 10, 5, 21, 3)', () => {
    expect(DEMO_HABITS.map((h) => streak(h, s.habitLog, s.today, s.gentle, s.cycle))).toEqual([12, 10, 5, 21, 3]);
  });
  it('gentle mode: lighter goals on luteal days', () => {
    expect(isGentle(true, s.cycle, s.today)).toBe(true); // day 23
    expect(goalOf(water, true)).toBe(6);
    expect(goalOf(water, false)).toBe(8);
    expect(isGentle(false, s.cycle, s.today)).toBe(false);
  });
  it('a missed gentle day keeps the streak safe', () => {
    const log = { ...s.habitLog, [addDays(s.today, -3)]: {} };
    expect(streak(DEMO_HABITS[3], log, s.today, true, s.cycle)).toBe(20); // skin: gap skipped, not broken
    expect(streak(DEMO_HABITS[3], log, s.today, false, s.cycle)).toBe(3); // gentle off: breaks
  });
  it('ticking a habit saves it for today', () => {
    const r = reducer(s, { type: 'habit', id: 'journal', value: 1 });
    expect(r.habitLog[s.today].journal).toBe(1);
  });
});

describe('to-dos', () => {
  const list = demoTodos(s.today);
  it('Today shows undone + done-today, Upcoming shows future, Done shows done', () => {
    expect(todoTab(list, 0, s.today).map((x) => x.t)).toEqual(['Finish presentation slides', 'Book dentist appointment', 'Reply to emails', 'Call mom']);
    expect(todoTab(list, 1, s.today).map((x) => x.t)).toEqual(['Pay rent', 'Plan weekend trip']);
    expect(todoTab(list, 2, s.today)).toHaveLength(2);
  });
  it('new tasks go on top of Today', () => {
    const r = reducer(s, { type: 'addTodo', todo: { id: 'n', t: 'Buy flowers', e: 'Low', done: false } });
    expect(todoTab(r.todos, 0, s.today)[0].t).toBe('Buy flowers');
  });
});
