// App state + actions. Saved on the phone after every change (encrypted SQLite;
// browser storage in the web preview). Demo links (?demo=...) never save.
import { LangSetting, resolveLang, setLang } from '@/i18n';
import React, { createContext, useContext, useEffect, useMemo, useReducer, useState } from 'react';
import { AppState as RNAppState, Platform } from 'react-native';
import { CycleData, PeriodMode, applyPeriodLog, removePeriod } from '@/lib/cycle';
import { ISODate, addDays, localISO } from '@/lib/dates';
import { SpaceKey } from '@/lib/nav';
import { DEMO_HABITS, Habit, HabitLog, Todo, demoHabitLog, demoTodos } from '@/lib/habits';
import { DEMO_SHELF, Product, SkinEntry, demoSkin } from '@/lib/skin';
import { deserialize, serialize } from './persist';
import { storage } from './storage';
import { LoadProblem } from '@/ui/LoadProblem';
import { clearOldExports, wipeFiles } from '@/lib/photos';

export type Track = 'Flow' | 'Mood' | 'Energy' | 'Symptoms';

export interface DayLog {
  mood?: number; // 0 low ... 4 great
  tracked: Record<Track, boolean>;
  note: string;
  flow?: number; // 0 spotting ... 3 heavy
  symptoms: string[];
  skin: string[];
}

export interface AvatarLook { tone: number; style: 'long' | 'bob' | 'curly' | 'bun'; hair: number }
export interface Reminders { period: boolean; fertile: boolean; daily: boolean; workout: boolean; dailyTime: string; periodTime?: string; fertileTime?: string; workoutTime?: string }

export interface AppState {
  name: string;
  today: ISODate;
  themeName: 'light' | 'dark' | 'auto';
  lang: LangSetting;
  onboarded: boolean;
  goals: string[];
  avatar: AvatarLook;
  lifeStage: number; // 0 natural, 1 hormonal BC, 2 trying, 3 pregnant, 4 (peri)menopause, 5 not sure
  irregular: boolean;
  backup: boolean;
  plan: 'yearly' | 'monthly' | null; // trial chosen on the paywall (store billing comes later)
  reminders: Reminders;
  cycle: CycleData;
  logs: Record<ISODate, DayLog>;
  spaces: Record<SpaceKey, boolean>;
  firstDay: boolean;
  skin: Record<ISODate, SkinEntry>;
  routine: Record<ISODate, number[]>; // tonight's steps done
  shelf: Product[];
  shareAnon: boolean;
  notify: string[]; // 'coming soon' spaces she wants to hear about
  habits: Habit[];
  habitLog: HabitLog;
  gentle: boolean;
  todos: Todo[];
  favWorkouts: string[];
  workoutLog: Record<ISODate, string[]>;
  foodDone: Record<ISODate, number[]>;
  activities: Record<ISODate, Activity[]>; // her own activities (walk, run, class…)
}

export type ActivityKind = 'walk' | 'run' | 'yoga' | 'gym' | 'other';
export interface Activity { id: string; kind: ActivityKind; min: number }

export const emptyLog = (): DayLog => ({ tracked: { Flow: false, Mood: false, Energy: false, Symptoms: false }, note: '', symptoms: [], skin: [] });

const NO_SPACES: Record<SpaceKey, boolean> = { work: false, food: false, skin: false, mood: false, habit: false, todo: false, ins: false };
const ALL_SPACES: Record<SpaceKey, boolean> = { work: true, food: true, skin: true, mood: true, habit: true, todo: true, ins: true };

/** A brand-new user: onboarding first. */
export function freshState(today: ISODate): AppState {
  return {
    name: '', today, themeName: 'light', lang: 'auto', onboarded: false, goals: [], avatar: { tone: 1, style: 'long', hair: 1 },
    lifeStage: 0, irregular: false, backup: false, plan: null,
    reminders: { period: true, fertile: false, daily: true, workout: false, dailyTime: '20:00', periodTime: '09:00', fertileTime: '09:00', workoutTime: '08:00' },
    cycle: { periodStarts: [], periodEnds: [], settings: { cycleLength: 28, periodLength: 5 } },
    logs: {}, spaces: { ...NO_SPACES }, firstDay: false,
    skin: {}, routine: {}, shelf: [], shareAnon: false,
    notify: [], habits: [...DEMO_HABITS], habitLog: {}, gentle: true, todos: [],
    favWorkouts: [], workoutLog: {}, foodDone: {}, activities: {},
  };
}

// Goals picked in onboarding switch on the matching spaces.
const GOAL_SPACE: Record<string, SpaceKey | undefined> = { Skin: 'skin', Fitness: 'work', Food: 'food', Mood: 'mood' };

type Action =
  | { type: 'mood'; date: ISODate; mood?: number }
  | { type: 'track'; date: ISODate; key: Track }
  | { type: 'note'; date: ISODate; note: string }
  | { type: 'savePeriod'; date: ISODate; mode: PeriodMode; flow?: number; symptoms: string[]; skin: string[] }
  | { type: 'removePeriod'; start: ISODate }
  | { type: 'restoreCycle'; cycle: CycleData }
  | { type: 'dismissTip' }
  | { type: 'theme'; themeName: 'light' | 'dark' | 'auto' }
  | { type: 'space'; key: SpaceKey; on: boolean }
  | { type: 'patch'; patch: Partial<Pick<AppState, 'name' | 'goals' | 'avatar' | 'lifeStage' | 'irregular' | 'backup' | 'plan' | 'reminders' | 'lang'>> }
  | { type: 'settings'; cycleLength?: number; periodLength?: number }
  | { type: 'setCycle'; lastStart: ISODate | null; cycleLength: number }
  | { type: 'finishOnboarding' }
  | { type: 'today'; today: ISODate }
  | { type: 'skinSave'; date: ISODate; entry: SkinEntry }
  | { type: 'routine'; date: ISODate; i: number }
  | { type: 'addProduct'; product: Product }
  | { type: 'shareAnon'; on: boolean }
  | { type: 'notify'; label: string }
  | { type: 'habit'; id: string; value: number; date?: ISODate }
  | { type: 'addHabit'; habit: Habit }
  | { type: 'gentle'; on: boolean }
  | { type: 'addTodo'; todo: Todo }
  | { type: 'toggleTodo'; id: string }
  | { type: 'favWorkout'; id: string }
  | { type: 'workoutDone'; id: string; date?: ISODate }
  | { type: 'food'; i: number; date?: ISODate }
  | { type: 'addActivity'; date: ISODate; activity: Activity }
  | { type: 'removeActivity'; date: ISODate; id: string }
  | { type: 'unWorkout'; date: ISODate; index: number }
  | { type: 'updateHabit'; id: string; patch: Partial<Habit> }
  | { type: 'moveHabit'; id: string; dir: -1 | 1 }
  | { type: 'updateTodo'; id: string; patch: Partial<Todo> }
  | { type: 'updateProduct'; id: string; patch: Partial<Product> }
  | { type: 'remove'; list: ListKey; ids: string[] }
  | { type: 'restore'; list: ListKey; items: [number, any][] }
  | { type: 'reset' };

/** Lists that can lose items (and get them back with Undo). */
export type ListKey = 'habits' | 'todos' | 'shelf';

/** Keeps a habit consistent after an edit: no stale gentle text or goals. */
function cleanHabit(h: Habit): Habit {
  const goal = h.goal && h.goal > 1 ? h.goal : undefined;
  return { ...h, goal, gentleGoal: goal && h.gentleGoal && h.gentleGoal < goal ? h.gentleGoal : undefined };
}

function patchLog(s: AppState, date: ISODate, fn: (l: DayLog) => DayLog): AppState {
  return { ...s, logs: { ...s.logs, [date]: fn(s.logs[date] ?? emptyLog()) } };
}

export function reducer(s: AppState, a: Action): AppState {
  switch (a.type) {
    case 'mood':
      return patchLog(s, a.date, (l) => ({ ...l, mood: a.mood }));
    case 'track':
      return patchLog(s, a.date, (l) => ({ ...l, tracked: { ...l.tracked, [a.key]: !l.tracked[a.key] } }));
    case 'note':
      return patchLog(s, a.date, (l) => ({ ...l, note: a.note }));
    case 'savePeriod': {
      const next = patchLog(s, a.date, (l) => ({ ...l, flow: a.mode === 0 ? a.flow : l.flow, symptoms: a.symptoms, skin: a.skin }));
      return { ...next, cycle: applyPeriodLog(s.cycle, a.date, a.mode) };
    }
    case 'removePeriod':
      return { ...s, cycle: removePeriod(s.cycle, a.start) };
    case 'restoreCycle': // Undo after removing a period
      return { ...s, cycle: a.cycle };
    case 'dismissTip':
      return { ...s, firstDay: false };
    case 'theme':
      return { ...s, themeName: a.themeName };
    case 'space':
      return { ...s, spaces: { ...s.spaces, [a.key]: a.on } };
    case 'patch':
      return { ...s, ...a.patch };
    case 'setCycle': {
      const starts = a.lastStart && a.lastStart <= s.today ? [a.lastStart] : [];
      return { ...s, cycle: { ...s.cycle, periodStarts: starts, settings: { ...s.cycle.settings, cycleLength: a.cycleLength } } };
    }
    case 'finishOnboarding': {
      if (s.onboarded) return s;
      const spaces = { ...s.spaces };
      s.goals.forEach((g) => { const k = GOAL_SPACE[g]; if (k) spaces[k] = true; });
      return { ...s, onboarded: true, firstDay: true, spaces };
    }
    case 'settings':
      return { ...s, cycle: { ...s.cycle, settings: { cycleLength: a.cycleLength ?? s.cycle.settings.cycleLength, periodLength: a.periodLength ?? s.cycle.settings.periodLength } } };
    case 'today':
      return a.today === s.today ? s : { ...s, today: a.today };
    case 'skinSave':
      return { ...s, skin: { ...s.skin, [a.date]: a.entry } };
    case 'routine': {
      const cur = s.routine[a.date] ?? [];
      return { ...s, routine: { ...s.routine, [a.date]: cur.includes(a.i) ? cur.filter((x) => x !== a.i) : [...cur, a.i] } };
    }
    case 'addProduct':
      return { ...s, shelf: [a.product, ...s.shelf] };
    case 'shareAnon':
      return { ...s, shareAnon: a.on };
    case 'notify':
      return { ...s, notify: s.notify.includes(a.label) ? s.notify.filter((x) => x !== a.label) : [...s.notify, a.label] };
    case 'habit':
    {
      const d = a.date && a.date <= s.today ? a.date : s.today; // never a future day
      return { ...s, habitLog: { ...s.habitLog, [d]: { ...s.habitLog[d], [a.id]: Math.max(0, a.value) } } };
    }
    case 'addHabit':
      return { ...s, habits: [...s.habits, a.habit] };
    case 'gentle':
      return { ...s, gentle: a.on };
    case 'addTodo':
      return { ...s, todos: [a.todo, ...s.todos] };
    case 'toggleTodo':
      return { ...s, todos: s.todos.map((x) => (x.id === a.id ? (x.done ? { ...x, done: false, doneOn: undefined } : { ...x, done: true, doneOn: s.today }) : x)) };
    case 'favWorkout':
      return { ...s, favWorkouts: s.favWorkouts.includes(a.id) ? s.favWorkouts.filter((x) => x !== a.id) : [...s.favWorkouts, a.id] };
    case 'workoutDone':
    {
      const d = a.date && a.date <= s.today ? a.date : s.today;
      return { ...s, workoutLog: { ...s.workoutLog, [d]: [...(s.workoutLog[d] ?? []), a.id] } };
    }
    case 'food': {
      const d = a.date && a.date <= s.today ? a.date : s.today;
      const cur = s.foodDone[d] ?? [];
      return { ...s, foodDone: { ...s.foodDone, [d]: cur.includes(a.i) ? cur.filter((x) => x !== a.i) : [...cur, a.i] } };
    }
    case 'addActivity':
      if (a.date > s.today) return s;
      return { ...s, activities: { ...s.activities, [a.date]: [...(s.activities[a.date] ?? []), a.activity] } };
    case 'removeActivity':
      return { ...s, activities: { ...s.activities, [a.date]: (s.activities[a.date] ?? []).filter((x) => x.id !== a.id) } };
    case 'unWorkout':
      return { ...s, workoutLog: { ...s.workoutLog, [a.date]: (s.workoutLog[a.date] ?? []).filter((_, i) => i !== a.index) } };
    case 'updateHabit':
      return { ...s, habits: s.habits.map((h) => (h.id === a.id ? cleanHabit({ ...h, ...a.patch }) : h)) };
    case 'moveHabit': {
      const i = s.habits.findIndex((h) => h.id === a.id), j = i + a.dir;
      if (i < 0 || j < 0 || j >= s.habits.length) return s;
      const habits = [...s.habits];
      [habits[i], habits[j]] = [habits[j], habits[i]];
      return { ...s, habits };
    }
    case 'updateTodo':
      return { ...s, todos: s.todos.map((x) => (x.id === a.id ? { ...x, ...a.patch } : x)) };
    case 'updateProduct':
      return { ...s, shelf: s.shelf.map((x) => (x.id === a.id ? { ...x, ...a.patch } : x)) };
    case 'remove':
      return { ...s, [a.list]: (s[a.list] as { id: string }[]).filter((x) => !a.ids.includes(x.id)) };
    case 'restore': {
      const list = [...(s[a.list] as { id: string }[])];
      for (const [i, item] of [...a.items].sort((x, y) => x[0] - y[0])) {
        if (!list.some((x) => x.id === item.id)) list.splice(Math.min(i, list.length), 0, item);
      }
      return { ...s, [a.list]: list };
    }
    case 'reset':
      return { ...freshState(s.today), themeName: s.themeName, lang: s.lang };
  }
}

// ---- Demo data (preview + fidelity tests) ----------------------------------
// Each demo puts "today" on the same cycle day as a prototype board.
const DEMO_DAY: Record<string, number> = { luteal: 23, period: 2, follicular: 9, ovulation: 14 };

export function demoState(opts: { demo?: string; now?: ISODate; theme?: string; spaces?: string; tip?: boolean; cycles?: string } = {}): AppState {
  const today = opts.now ?? '2026-12-09';
  const day = DEMO_DAY[opts.demo ?? 'luteal'] ?? 23;
  const last = addDays(today, -(day - 1));
  const focus: Record<SpaceKey, boolean> = { ...NO_SPACES, mood: true, habit: true, todo: true };
  const demo: AppState = {
    ...freshState(today),
    name: 'Mia',
    onboarded: true,
    goals: ['Energy', 'Skin'],
    themeName: opts.theme === 'dark' ? 'dark' : 'light',
    plan: 'yearly',
    cycle: { periodStarts: opts.cycles === '1' ? [addDays(last, -28), last] : [addDays(last, -56), addDays(last, -28), last], periodEnds: [], settings: { cycleLength: 28, periodLength: 5 } },
    logs: { [today]: { ...emptyLog(), tracked: { Flow: false, Mood: true, Energy: false, Symptoms: false }, symptoms: ['Cramps'], skin: ['Oily'] } },
    spaces: opts.spaces === 'focus' ? focus : opts.spaces === 'new' ? { ...NO_SPACES } : { ...ALL_SPACES },
    firstDay: !!opts.tip,
    skin: demoSkin(last, today),
    shelf: DEMO_SHELF,
    habits: DEMO_HABITS,
    habitLog: demoHabitLog(today),
    todos: demoTodos(today),
    notify: ['Face yoga'],
  };
  for (const k of [6, 8, 10, 12, 34, 36, 38]) { // high-energy days, mostly follicular
    const d = addDays(last, -56 + k - 1);
    demo.logs[d] = { ...emptyLog(), tracked: { Flow: false, Mood: false, Energy: true, Symptoms: false } };
  }
  demo.logs[addDays(last, -10)] = { ...emptyLog(), tracked: { Flow: false, Mood: false, Energy: true, Symptoms: false } };
  return demo;
}

/** Web links with ?demo=, ?fresh=1 etc. open a fixed, unsaved state (preview + tests). */
function linkState(): AppState | null {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return null;
  const q = new URLSearchParams(window.location.search);
  const theme = q.get('theme') ?? undefined;
  const lang: LangSetting = q.get('lang') === 'de' ? 'de' : q.get('lang') === 'auto' ? 'auto' : 'en';
  if (q.get('fresh') === '1') return { ...freshState(q.get('now') ?? '2026-12-09'), themeName: theme === 'dark' ? 'dark' : 'light', lang };
  if (!['demo', 'now', 'theme', 'spaces', 'tip', 'cycles', 'lang'].some((k) => q.has(k))) return null;
  return { ...demoState({ demo: q.get('demo') ?? undefined, now: q.get('now') ?? undefined, theme, spaces: q.get('spaces') ?? undefined, tip: q.get('tip') === '1', cycles: q.get('cycles') ?? undefined }), lang };
}

/**
 * Loads saved data; unreadable data is kept aside (never deleted) and the app starts fresh.
 * If the storage itself can't be opened this throws: starting fresh then would save an
 * empty app over her real data.
 */
export async function loadSaved(today: ISODate, tries = 3, wait = 400): Promise<AppState> {
  const fresh = freshState(today);
  let raw: string | null = null;
  for (let k = 1; ; k++) {
    try { raw = await storage.load(); break; } catch (e) {
      if (k >= tries) throw e;
      await new Promise((r) => setTimeout(r, wait));
    }
  }
  const s = deserialize(raw, today, fresh);
  if (raw && !s) await storage.keepCorrupt(raw).catch(() => {});
  return s ?? fresh;
}

const Ctx = createContext<{ s: AppState; dispatch: React.Dispatch<Action>; wipe: () => Promise<void> } | null>(null);

export function StoreProvider({ children, init }: { children: React.ReactNode; init?: AppState }) {
  const fixed = useMemo(() => init ?? linkState(), []);
  const [boot, setBoot] = useState<AppState | null>(fixed);
  const [failed, setFailed] = useState(false);
  const load = () => { setFailed(false); loadSaved(localISO(new Date())).then(setBoot, () => setFailed(true)); };
  useEffect(() => {
    clearOldExports();
    if (!fixed) load();
  }, []);
  if (failed) return <LoadProblem onRetry={load} />;
  if (!boot) return null;
  return <Live initial={boot} persist={!fixed}>{children}</Live>;
}

function Live({ initial, persist, children }: { initial: AppState; persist: boolean; children: React.ReactNode }) {
  const [s, dispatch] = useReducer(reducer, initial);
  setLang(resolveLang(s.lang)); // before children render, so all text matches
  useEffect(() => {
    if (persist) storage.save(serialize(s)).catch(() => {});
  }, [s]);
  // A new day starts while the app stays open: move "today" forward.
  useEffect(() => {
    if (!persist) return;
    const tick = () => dispatch({ type: 'today', today: localISO(new Date()) });
    const sub = RNAppState.addEventListener('change', (st) => { if (st === 'active') tick(); });
    const id = setInterval(tick, 30000); // midnight can also pass while she's looking at it
    return () => { sub.remove(); clearInterval(id); };
  }, []);
  const wipe = async () => { await storage.clear(); wipeFiles(); dispatch({ type: 'reset' }); };
  const v = useMemo(() => ({ s, dispatch, wipe }), [s]);
  return <Ctx.Provider value={v}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStore outside StoreProvider');
  return v;
}
