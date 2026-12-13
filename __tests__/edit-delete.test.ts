import { reducer, demoState } from '@/state/store';
import { dueFor, todoDay, todoTab } from '@/lib/habits';
import { tr, setLang } from '@/i18n';

const base = () => demoState({ demo: 'luteal' }); // today = 2026-12-09 (Wed)

describe('habits: edit, reorder, delete + undo', () => {
  it('rename drops the old gentle title so the new name shows on every day', () => {
    const s = reducer(base(), { type: 'updateHabit', id: 'stretch', patch: { title: 'Yoga', gentleTitle: undefined } });
    const h = s.habits.find((x) => x.id === 'stretch')!;
    expect(h.title).toBe('Yoga');
    expect(h.gentleTitle).toBeUndefined();
  });
  it('goal 1 makes a simple tick habit; a gentle goal never exceeds the goal', () => {
    let s = reducer(base(), { type: 'updateHabit', id: 'water', patch: { goal: 1 } });
    expect(s.habits[0].goal).toBeUndefined();
    s = reducer(base(), { type: 'updateHabit', id: 'water', patch: { goal: 5 } });
    expect(s.habits[0].gentleGoal).toBeUndefined(); // old gentle goal 6 > 5
    s = reducer(base(), { type: 'updateHabit', id: 'water', patch: { goal: 10 } });
    expect(s.habits[0].gentleGoal).toBe(6);
  });
  it('move up / down swaps neighbours and ignores the ends', () => {
    let s = reducer(base(), { type: 'moveHabit', id: 'stretch', dir: -1 });
    expect(s.habits.map((h) => h.id).slice(0, 2)).toEqual(['stretch', 'water']);
    const same = reducer(s, { type: 'moveHabit', id: 'stretch', dir: -1 });
    expect(same).toBe(s);
  });
  it('delete then undo puts the habit back in its place, streak history kept', () => {
    const s0 = base();
    const i = s0.habits.findIndex((h) => h.id === 'journal');
    const del = reducer(s0, { type: 'remove', list: 'habits', ids: ['journal'] });
    expect(del.habits.some((h) => h.id === 'journal')).toBe(false);
    expect(del.habitLog).toBe(s0.habitLog);
    const back = reducer(del, { type: 'restore', list: 'habits', items: [[i, s0.habits[i]]] });
    expect(back.habits.map((h) => h.id)).toEqual(s0.habits.map((h) => h.id));
    // A double undo never duplicates.
    expect(reducer(back, { type: 'restore', list: 'habits', items: [[i, s0.habits[i]]] }).habits.length).toBe(s0.habits.length);
  });
  it('the Today stepper can take a glass back', () => {
    let s = reducer(base(), { type: 'habit', id: 'water', value: 4 });
    s = reducer(s, { type: 'habit', id: 'water', value: 3 });
    expect(s.habitLog[s.today].water).toBe(3);
  });
});

describe('to-dos: edit, dates, done tasks, clear', () => {
  it('edit changes text, energy and day', () => {
    const s0 = base();
    const s = reducer(s0, { type: 'updateTodo', id: 't2', patch: { t: 'Dentist', e: 'High', due: dueFor('tomorrow', s0.today) } });
    const x = s.todos.find((t) => t.id === 't2')!;
    expect([x.t, x.e, x.due]).toEqual(['Dentist', 'High', '2026-12-10']);
    expect(todoTab(s.todos, 1, s.today).some((t) => t.id === 't2')).toBe(true); // moved to Upcoming
  });
  it('day options give the right dates', () => {
    expect(dueFor('any', '2026-12-09')).toBeUndefined();
    expect(dueFor('weekend', '2026-12-09')).toBe('2026-12-12'); // Sat
    expect(dueFor('weekend', '2026-12-12')).toBe('2026-12-13'); // Sat -> Sun
    expect(dueFor('nextweek', '2026-12-09')).toBe('2026-12-14'); // Mon
    expect(todoDay('2026-12-14', '2026-12-09')).toBe('nextweek');
    expect(todoDay('2026-12-25', '2026-12-09')).toBeNull(); // kept as is
    expect(todoDay(undefined, '2026-12-09')).toBe('any');
  });
  it('a task done today stays on Today, then moves to Done the next day', () => {
    let s = reducer(base(), { type: 'toggleTodo', id: 't4' });
    expect(todoTab(s.todos, 0, s.today).some((t) => t.id === 't4')).toBe(true);
    s = reducer(s, { type: 'today', today: '2026-12-10' });
    expect(todoTab(s.todos, 0, s.today).some((t) => t.id === 't4')).toBe(false);
    expect(todoTab(s.todos, 2, s.today).some((t) => t.id === 't4')).toBe(true);
  });
  it('un-ticking clears the done day', () => {
    let s = reducer(base(), { type: 'toggleTodo', id: 't4' });
    s = reducer(s, { type: 'toggleTodo', id: 't4' });
    expect(s.todos.find((t) => t.id === 't4')!.doneOn).toBeUndefined();
  });
  it('old saved done tasks (no done day) leave Today', () => {
    const s = base();
    const old = [{ id: 'x', t: 'Old', e: 'Low' as const, done: true }];
    expect(todoTab(old, 0, s.today)).toEqual([]);
    expect(todoTab(old, 2, s.today).length).toBe(1);
  });
  it('clear done + undo restores all of them in order', () => {
    const s0 = base();
    const items = s0.todos.map((x, i) => [i, x] as [number, typeof x]).filter(([, x]) => x.done);
    const cleared = reducer(s0, { type: 'remove', list: 'todos', ids: items.map(([, x]) => x.id) });
    expect(cleared.todos.every((x) => !x.done)).toBe(true);
    const back = reducer(cleared, { type: 'restore', list: 'todos', items });
    expect(back.todos.map((x) => x.id)).toEqual(s0.todos.map((x) => x.id));
  });
});

describe('shelf: edit + remove', () => {
  it('edit name and time of day', () => {
    const s = reducer(base(), { type: 'updateProduct', id: 'p2', patch: { name: 'Serum', when: 'am' } });
    const p = s.shelf.find((x) => x.id === 'p2')!;
    expect([p.name, p.when, p.tip]).toEqual(['Serum', 'am', 'luteal']);
  });
  it('remove then undo', () => {
    const s0 = base();
    const s = reducer(s0, { type: 'remove', list: 'shelf', ids: ['p1'] });
    expect(s.shelf.length).toBe(s0.shelf.length - 1);
    expect(reducer(s, { type: 'restore', list: 'shelf', items: [[0, s0.shelf[0]]] }).shelf[0].id).toBe('p1');
  });
});

describe('German for the new parts', () => {
  afterAll(() => setLang('en'));
  it('translates sheets, options and toasts', () => {
    setLang('de');
    expect(tr('Edit habit')).toBe('Gewohnheit bearbeiten');
    expect(tr('Next week')).toBe('Nächste Woche');
    expect(tr('3 tasks cleared')).toBe('3 Aufgaben gelöscht');
    expect(tr('“Yoga” deleted')).toBe('„Yoga“ gelöscht');
    expect(tr('Undo')).toBe('Rückgängig');
  });
});
