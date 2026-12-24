// Spaces, Habits, Todos: match boards (+ Dark).
import React, { useState } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Text, TextInput } from '@/ui/Text';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated from 'react-native-reanimated';
import { F, Theme, useTheme } from '@/theme/theme';
import { useStore } from '@/state/store';
import { SpaceKey } from '@/lib/nav';
import { cycleInfo } from '@/lib/cycle';
import { gentleOn } from '@/lib/lifeStage';
import { initial } from '@/lib/name';
import { tr } from '@/i18n';
import { energyTip, tipKind } from '@/lib/tips';
import { DayPick, Energy, FLAME, HABIT_PATH, Habit, Todo, dueFor, goalOf, isDefaultHabit, isDone, isGentle, isSample, streak, titleOf, todoDay, todoTab } from '@/lib/habits';
import { WEEKDAYS, parts } from '@/lib/dates';
import { Icon, IconName, PathIcon } from '@/ui/Icon';
import { Rise, Tap, usePop } from '@/ui/motion';
import { Cta, Page, Switch, goBack, useTop } from '@/ui/Onboard';
import { DOWN, DangerBtn, Field, Label, Pair, Seg, Sheet, Stepper, UP } from '@/ui/Sheet';
import { useUndo } from '@/ui/Undo';
import { useDay } from '@/state/useDay';
import { DayBanner } from '@/ui/DayBanner';

const tintOf = (t: Theme, k: string) => ({ today: t.tintPeriod, cal: t.tintPeriod, skin: t.tintPeriod, work: t.tintFoll, todo: t.tintFoll, food: t.tintOv, ins: t.tintOv, mood: t.tintLut, habit: t.tintLut } as Record<string, string>)[k] ?? t.tintLut;
const ICON: Record<string, IconName> = { today: 'today', cal: 'cal', skin: 'skin', work: 'work', food: 'food', mood: 'mood', habit: 'habit', todo: 'todo', ins: 'ins', grid: 'grid', more: 'more' };

function Header({ title, back = '/', label = 'Back', right }: { title: string; back?: any; label?: string; right?: React.ReactNode }) {
  const t = useTheme();
  const { top } = useTop();
  return (
    <Rise delay={0} style={{ paddingTop: top, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <Tap accessibilityRole="button" accessibilityLabel={label} onPress={() => goBack(back)} style={[st.round, { backgroundColor: t.card, borderColor: t.line }]}>
          <Icon name="chevL" size={18} color={t.ink} width={2} />
        </Tap>
        <Text accessibilityRole="header" style={{ fontSize: 15, fontFamily: F[800], color: t.ink }}>{title}</Text>
      </View>
      {right}
    </Rise>
  );
}

// ---- Spaces ----------------------------------------------------------------------
const SP: [SpaceKey | 'cycle', string, string, string][] = [['cycle', 'Cycle', 'Core · always on', 'today'], ['skin', 'Skin', 'Forecast + routines', 'skin'], ['work', 'Move', 'Moves by phase', 'work'], ['food', 'Eat', 'What to eat when', 'food'], ['mood', 'Mood', 'In your daily log', 'mood'], ['habit', 'Habits', 'Gentle streaks', 'habit'], ['todo', 'To-dos', 'Energy-smart lists', 'todo']];

export function Spaces() {
  const t = useTheme();
  const { s, dispatch } = useStore();
  const n = 1 + SP.filter(([k]) => k !== 'cycle' && s.spaces[k as SpaceKey]).length;
  return (
    <Page>
      <Header title="Spaces" />
      <Rise delay={50} style={{ paddingTop: 16, paddingHorizontal: 24, gap: 6 }}>
        <Text style={{ fontFamily: F.serif, fontSize: 40, lineHeight: 42, color: t.ink }}>Your app, <Text style={{ fontFamily: F.serifItalic }}>your way.</Text></Text>
        <Text style={{ fontSize: 14, fontFamily: F[600], color: t.muted }}>Turn on only what you need. {n} spaces on.</Text>
      </Rise>
      <Rise delay={100} style={{ marginTop: 20, marginHorizontal: 16, flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {SP.map(([k, name, sub, ic]) => {
          const core = k === 'cycle';
          const on = core || s.spaces[k as SpaceKey];
          return (
            <Tap key={k} accessibilityRole="switch" accessibilityLabel={name} accessibilityState={{ checked: on, disabled: core }} disabled={core}
              onPress={() => dispatch({ type: 'space', key: k as SpaceKey, on: !on })} style={[st.space, { backgroundColor: t.card, borderColor: t.line, opacity: on ? 1 : 0.55 }]}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', alignSelf: 'stretch' }}>
                <View style={[st.c34, { backgroundColor: tintOf(t, k === 'cycle' ? 'today' : k) }]}><Icon name={ICON[ic]} size={18} color={t.ink} /></View>
                {core ? <PathIcon d="M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z" size={16} color={t.muted} /> : <Switch small on={on} trackOff={t.line} trackOn={t.action} knobOff={t.dark ? t.muted : '#FFFFFF'} knobOn={t.accent} />}
              </View>
              <View style={{ gap: 1 }}>
                <Text style={{ fontSize: 14, fontFamily: F[800], color: t.ink }}>{name}</Text>
                <Text style={{ fontSize: 11, fontFamily: F[700], color: t.muted }}>{sub}</Text>
              </View>
            </Tap>
          );
        })}
      </Rise>
    </Page>
  );
}

function TabHeader({ title, plus }: { title: string; plus?: () => void }) {
  const t = useTheme();
  const { s } = useStore();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const size = tr(title).length > 10 && width < 385 ? 34 : 44; // "Gewohnheiten" on small phones
  return (
    <Rise delay={0} style={{ paddingTop: Math.max(54, insets.top + 10), paddingHorizontal: 24, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
      <Text accessibilityRole="header" numberOfLines={1} style={{ flexShrink: 1, fontFamily: F.serifItalic, fontSize: size, lineHeight: 44, color: t.ink }}>{title}</Text>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {plus && <Tap accessibilityRole="button" accessibilityLabel="New habit" onPress={plus} style={[st.round, { backgroundColor: t.card, borderColor: t.line }]}><Icon name="plus" size={18} color={t.ink} width={2} /></Tap>}
        <Tap accessibilityRole="link" accessibilityLabel="Profile" onPress={() => router.push('/profile')} style={[st.round, { borderWidth: 0, backgroundColor: t.tintLut }]}>
          <Text style={{ fontSize: 16, fontFamily: F[800], color: t.onTintLut }}>{initial(s.name)}</Text>
        </Tap>
      </View>
    </Rise>
  );
}

export function useHabitsToday(day?: string) {
  const { s } = useStore();
  const d = day ?? s.today;
  const gentle = isGentle(gentleOn(s), s.cycle, d);
  const done = s.habits.filter((h) => isDone(h, s.habitLog, d, gentle));
  return { gentle, done, total: s.habits.length };
}

export function Habits() {
  const t = useTheme();
  const { s, dispatch } = useStore();
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const { day, past } = useDay();
  const { gentle, done, total } = useHabitsToday(day);
  const phase = cycleInfo(s.cycle, day)?.phase;
  const tip = gentle ? `${phase === 'luteal' ? 'Luteal' : 'Period'} days: goals are lighter and your streaks stay safe.` : 'On low-energy days, goals get lighter and streaks stay safe.';
  const pct = total ? Math.round((done.length / total) * 100) : 0;
  const tints = { lut: t.tintLut, foll: t.tintFoll, ov: t.tintOv, period: t.tintPeriod };
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
        <TabHeader title="Habits" plus={() => setAdding(true)} />
        {past && <DayBanner day={day} />}
        <Rise delay={50} style={[st.gentle, { backgroundColor: t.tintLut }]}>
          <View style={{ gap: 2, flex: 1 }}>
            <Text style={{ fontSize: 15, fontFamily: F[800], color: t.onTintLut }}>Gentle mode</Text>
            <Text style={{ fontSize: 13, fontFamily: F[600], lineHeight: 17.55, color: t.onTintLut }}>{tip}</Text>
          </View>
          <Tap accessibilityRole="switch" accessibilityLabel="Gentle mode" accessibilityState={{ checked: s.gentle }} onPress={() => dispatch({ type: 'gentle', on: !s.gentle })} style={{ width: 52, height: 44, alignItems: 'center', justifyContent: 'center' }}>
            <Switch small on={s.gentle} trackOff={t.line} trackOn={t.action} knobOff={t.dark ? t.muted : '#FFFFFF'} knobOn={t.accent} />
          </Tap>
        </Rise>
        <Rise delay={100} style={[st.prog, { backgroundColor: t.card, borderColor: t.line }]}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <Text style={{ fontFamily: F.serif, fontSize: 26, lineHeight: 26, color: t.ink }}>{done.length} of {total} <Text style={{ fontFamily: F.serifItalic }}>{past ? 'that day' : 'today'}</Text></Text>
            <Text style={{ fontSize: 13, fontFamily: F[800], color: t.muted }}>{pct}%</Text>
          </View>
          <View style={{ height: 10, borderRadius: 5, backgroundColor: t.line, overflow: 'hidden' }}>
            <View style={{ width: `${pct}%`, height: 10, borderRadius: 5, backgroundColor: t.phase.luteal }} />
          </View>
        </Rise>
        <Rise delay={150} style={{ marginTop: 12, marginHorizontal: 16, gap: 8 }}>
          {s.habits.map((h) => <HabitRow key={h.id} h={h} day={day} gentle={gentle} tint={tints[h.tint]} onEdit={() => setEditing(h.id)} />)}
        </Rise>
      </ScrollView>
      {adding && <NameSheet title="habit" placeholder="e.g. Evening walk" onClose={() => setAdding(false)} onAdd={(name) => { dispatch({ type: 'addHabit', habit: { id: 'h' + Date.now(), title: name, icon: 'habit', tint: 'foll' } }); setAdding(false); }} />}
      {editing && <HabitSheet id={editing} day={day} onClose={() => setEditing(null)} />}
    </View>
  );
}

function HabitSheet({ id, day, onClose }: { id: string; day: string; onClose: () => void }) {
  const { s, dispatch } = useStore();
  const undo = useUndo();
  const i = s.habits.findIndex((x) => x.id === id);
  const h = s.habits[i];
  // Bloom's own habits are stored in English; show (and compare) the name she sees.
  const shown = h ? (isDefaultHabit(h) ? tr(h.title) : h.title) : '';
  const [name, setName] = useState(shown);
  const { gentle } = useHabitsToday(day);
  const [goal, setGoal] = useState(h?.goal ?? 1);
  if (!h) return null;
  const today = s.habitLog[day]?.[h.id] ?? 0;
  const unit = h.icon === 'water' ? 'glass' : 'time';
  const plural = (n: number) => `${n} ${n === 1 ? unit : unit === 'glass' ? 'glasses' : 'times'}`;
  const save = () => {
    const title = !name.trim() || name.trim() === shown ? h.title : name.trim();
    dispatch({ type: 'updateHabit', id, patch: { title, gentleTitle: title === h.title ? h.gentleTitle : undefined, goal: goal > 1 ? goal : undefined } });
    // A shorter goal shouldn't leave today's count above it.
    if (today > Math.max(1, goal)) dispatch({ type: 'habit', id, value: Math.max(1, goal), date: day });
    onClose();
  };
  const del = () => {
    dispatch({ type: 'remove', list: 'habits', ids: [id] });
    undo.show(`“${shown}” deleted`, () => dispatch({ type: 'restore', list: 'habits', items: [[i, h]] }));
    onClose();
  };
  return (
    <Sheet a="Edit " b="habit" onClose={onClose}>
      <Field value={name} onChange={setName} label="Habit name" />
      <Stepper label="Daily goal" value={goal} text={goal === 1 ? 'Once' : plural(goal)} min={1} max={20} onChange={setGoal} />
      {h.goal && h.goal > 1 && <Stepper label={day === s.today ? 'Today' : 'That day'} value={today} text={`${today} / ${goalOf(h, gentle)}`} min={0} max={goalOf(h, gentle)} onChange={(v) => dispatch({ type: 'habit', id, value: v, date: day })} />}
      <Pair items={[['Move up', UP, () => dispatch({ type: 'moveHabit', id, dir: -1 }), i === 0], ['Move down', DOWN, () => dispatch({ type: 'moveHabit', id, dir: 1 }), i === s.habits.length - 1]]} />
      <Cta label="Save" arrow={false} disabled={!name.trim()} onPress={save} />
      <DangerBtn label="Delete habit" onPress={del} />
    </Sheet>
  );
}

function HabitRow({ h, day, gentle, tint, onEdit }: { h: Habit; day: string; gentle: boolean; tint: string; onEdit: () => void }) {
  const t = useTheme();
  const { s, dispatch } = useStore();
  const v = s.habitLog[day]?.[h.id] ?? 0;
  const goal = goalOf(h, gentle);
  const on = v >= goal;
  const n = streak(h, s.habitLog, s.today, gentleOn(s), s.cycle);
  const meta = h.goal ? `${on ? 'Done' : h.icon === 'water' ? 'Glasses' : 'Times'} · ${n}-day streak` : n ? `${n}-day streak` : 'New · start today';
  const pop = usePop(on, 1);
  const shrink = usePop(!on, 0.9);
  return (
    <View style={[st.habit, { backgroundColor: t.card, borderColor: t.line }]}>
      <Tap accessibilityRole="button" accessibilityLabel={`Edit ${titleOf(h, gentle)}`} onPress={onEdit} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flexGrow: 1, flexShrink: 1, alignSelf: 'stretch' }}>
      <View style={[st.c40, { backgroundColor: tint }]}><PathIcon d={HABIT_PATH[h.icon]} size={20} color={t.ink} /></View>
      <View style={{ gap: 2, flexGrow: 1, flexShrink: 1 }}>
        <Text style={{ fontSize: 15, fontFamily: F[800], color: t.ink, opacity: on ? 0.55 : 1, textDecorationLine: on ? 'line-through' : 'none' }} raw={!isDefaultHabit(h)}>{titleOf(h, gentle)}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <PathIcon d={FLAME} size={13} color="#E07A4F" width={2} />
          <Text style={{ fontSize: 12, fontFamily: F[700], color: t.muted }}>{meta}</Text>
        </View>
      </View>
      </Tap>
      {h.goal && on && <Text style={{ fontSize: 13, fontFamily: F[800], color: t.muted, paddingHorizontal: 6 }}>{v} / {goal}</Text>}
      {h.goal && !on && (
        <Tap accessibilityRole="button" accessibilityLabel={h.icon === 'water' ? 'Add a glass' : 'Add one'} onPress={() => dispatch({ type: 'habit', id: h.id, value: Math.min(goal, v + 1), date: day })} style={[st.count, { borderColor: t.line, backgroundColor: t.bg }]}>
          <Icon name="plus" size={14} color={t.ink} width={2.2} />
          <Text style={{ fontSize: 13, fontFamily: F[800], color: t.ink }}>{v} / {goal}</Text>
        </Tap>
      )}
      <Tap accessibilityRole="checkbox" accessibilityLabel={titleOf(h, gentle)} accessibilityState={{ checked: on }} onPress={() => dispatch({ type: 'habit', id: h.id, value: on ? (h.goal ? goal - 1 : 0) : goal, date: day })} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
        <Animated.View style={[st.hbox, on ? { backgroundColor: t.action } : { borderWidth: 1.5, borderColor: t.check }, on ? pop : shrink]}>
          <Icon name="check" size={16} color={on ? t.onAction : 'transparent'} width={3} />
        </Animated.View>
      </Tap>
    </View>
  );
}

// ---- To-dos ----------------------------------------------------------------------
export function Todos() {
  const t = useTheme();
  const { s, dispatch } = useStore();
  const [tab, setTab] = useState<0 | 1 | 2>(0);
  const [draft, setDraft] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const undo = useUndo();
  const list = todoTab(s.todos, tab, s.today);
  const add = () => { const v = draft.trim(); if (!v) return; dispatch({ type: 'addTodo', todo: { id: 't' + Date.now(), t: v, e: 'Low', done: false } }); setDraft(''); setTab(0); };
  const E: Record<string, [string, string]> = { High: [t.tintFoll, t.onTintFoll], Medium: [t.tintOv, t.onTintOv], Low: [t.tintLut, t.onTintLut] };
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <TabHeader title="To-dos" />
        <Rise delay={50} style={[st.input, { backgroundColor: t.card, borderColor: t.line }]}>
          <TextInput value={draft} onChangeText={setDraft} onSubmitEditing={add} returnKeyType="done" placeholder="Add a task…" placeholderTextColor={t.muted} accessibilityLabel="New task" maxLength={80}
            style={{ flex: 1, minHeight: 44, fontSize: 15, fontFamily: F[600], color: t.ink }} />
          <Tap accessibilityRole="button" accessibilityLabel="Add task" onPress={add} style={[st.addBtn, { backgroundColor: t.action }]}><Icon name="plus" size={18} color={t.plusOnAction} width={2.4} /></Tap>
        </Rise>
        <Rise delay={100} style={[st.tip, { backgroundColor: t.tintFoll }]}>
          <View style={[st.c36, { backgroundColor: t.card }]}><Icon name="energy" size={18} color={t.onTintFoll} /></View>
          <Text style={{ flex: 1, fontSize: 13, fontFamily: F[700], lineHeight: 18.2, color: t.onTintFoll }}>{energyTip(tipKind(s, s.today))}</Text>
        </Rise>
        <Rise delay={150} style={[st.tabs, { backgroundColor: t.card, borderColor: t.line }]}>
          {(['Today', 'Upcoming', 'Done'] as const).map((l, k) => (
            <Tap key={l} accessibilityRole="tab" accessibilityState={{ selected: tab === k }} onPress={() => setTab(k as 0 | 1 | 2)} style={[st.tab, tab === k && { backgroundColor: t.action }]}>
              <Text style={{ fontSize: 14, fontFamily: F[800], color: tab === k ? t.onAction : t.ink }}>{l}</Text>
            </Tap>
          ))}
        </Rise>
        <Rise delay={200} style={{ marginTop: 12, marginHorizontal: 16, gap: 8 }}>
          {list.map((x) => {
            const [bg, ink] = x.due && x.due > s.today ? [t.line, t.ink] : E[x.e];
            return (
              <View key={x.id} style={[st.task, { backgroundColor: t.card, borderColor: t.line }]}>
                <Tap accessibilityRole="checkbox" accessibilityLabel={x.t} accessibilityState={{ checked: x.done }} onPress={() => dispatch({ type: 'toggleTodo', id: x.id })} hitSlop={12}>
                  <View style={[st.tbox, x.done ? { backgroundColor: t.action } : { borderWidth: 1.5, borderColor: t.check, transform: [{ scale: 0.9 }] }]}>
                    <Icon name="check" size={14} color={x.done ? t.onAction : 'transparent'} width={3.2} />
                  </View>
                </Tap>
                <Tap accessibilityRole="button" accessibilityLabel={`Edit ${x.t}`} onPress={() => setEditing(x.id)} style={{ flexGrow: 1, flexShrink: 1, flexDirection: 'row', alignItems: 'center', gap: 12, alignSelf: 'stretch' }}>
                  <Text style={{ flexGrow: 1, flexShrink: 1, flexBasis: 0, minWidth: 0, fontSize: 15, fontFamily: F[700], color: t.ink, opacity: x.done ? 0.5 : 1, textDecorationLine: x.done ? 'line-through' : 'none' }} raw={!isSample(x.id)}>{x.t}</Text>
                  <Text style={[st.tag, { backgroundColor: bg, color: ink }]}>{x.due && x.due > s.today ? WEEKDAYS[parts(x.due).wd].slice(0, 3) : `${x.e} energy`}</Text>
                </Tap>
              </View>
            );
          })}
          {list.length === 0 && <Text style={{ padding: 20, textAlign: 'center', fontSize: 14, fontFamily: F[600], color: t.muted }}>Nothing here. Enjoy the calm.</Text>}
          {tab === 2 && list.length > 0 && (
            <Tap accessibilityRole="button" onPress={() => {
              const items = s.todos.map((x, i) => [i, x] as [number, Todo]).filter(([, x]) => x.done);
              dispatch({ type: 'remove', list: 'todos', ids: items.map(([, x]) => x.id) });
              undo.show(items.length === 1 ? '1 task cleared' : `${items.length} tasks cleared`, () => dispatch({ type: 'restore', list: 'todos', items }));
            }} style={{ minHeight: 44, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 14, fontFamily: F[800], color: t.muted }}>Clear done tasks</Text>
            </Tap>
          )}
        </Rise>
      </ScrollView>
      {editing && <TodoSheet id={editing} onClose={() => setEditing(null)} />}
    </View>
  );
}

function TodoSheet({ id, onClose }: { id: string; onClose: () => void }) {
  const { s, dispatch } = useStore();
  const undo = useUndo();
  const i = s.todos.findIndex((x) => x.id === id);
  const x = s.todos[i];
  const [text, setText] = useState(x?.t ?? '');
  const [e, setE] = useState<Energy>(x?.e ?? 'Low');
  const [day, setDay] = useState<DayPick | null>(x ? todoDay(x.due, s.today) : 'any');
  if (!x) return null;
  const save = () => {
    // Keep an unusual date (one none of the options give) unless she picks a new one.
    const due = day === null ? x.due : dueFor(day, s.today);
    dispatch({ type: 'updateTodo', id, patch: { t: text.trim() || x.t, e, due } });
    onClose();
  };
  const del = () => {
    dispatch({ type: 'remove', list: 'todos', ids: [id] });
    undo.show('Task deleted', () => dispatch({ type: 'restore', list: 'todos', items: [[i, x]] }));
    onClose();
  };
  return (
    <Sheet a="Edit " b="task" onClose={onClose}>
      <Field value={text} onChange={setText} label="Task name" max={80} />
      <Label>Energy it needs</Label>
      <Seg value={e} onChange={setE} options={[['High', 'High'], ['Medium', 'Medium'], ['Low', 'Low']]} />
      <Label>When</Label>
      <Seg value={day} onChange={setDay} options={[['any', 'Anytime'], ['tomorrow', 'Tomorrow'], ['weekend', 'Weekend'], ['nextweek', 'Next week']]} />
      <Cta label="Save" arrow={false} disabled={!text.trim()} onPress={save} />
      <DangerBtn label="Delete task" onPress={del} />
    </Sheet>
  );
}

function NameSheet({ title, placeholder, onClose, onAdd }: { title: string; placeholder: string; onClose: () => void; onAdd: (name: string) => void }) {
  const t = useTheme();
  const [name, setName] = useState('');
  return (
    <Sheet a="New " b={title} onClose={onClose}>
      <TextInput value={name} onChangeText={setName} placeholder={placeholder} placeholderTextColor={t.muted} autoFocus accessibilityLabel={`${title} name`} maxLength={40}
        onSubmitEditing={() => name.trim() && onAdd(name.trim())} returnKeyType="done"
        style={{ minHeight: 50, borderRadius: 16, borderWidth: 1, borderColor: t.line, backgroundColor: t.card, paddingHorizontal: 14, fontSize: 15, fontFamily: F[600], color: t.ink }} />
      <Cta label="Add" arrow={false} disabled={!name.trim()} onPress={() => onAdd(name.trim())} />
    </Sheet>
  );
}

const st = StyleSheet.create({
  round: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  mini: { minHeight: 58, borderWidth: 1, borderRadius: 32, flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', paddingHorizontal: 6 },
  slot: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  barCard: { marginTop: 14, marginHorizontal: 16, borderRadius: 24, paddingTop: 12, paddingHorizontal: 12, paddingBottom: 14, gap: 10 },
  space: { flexBasis: 150, flexGrow: 1, height: 86, borderRadius: 20, borderWidth: 1, paddingVertical: 10, paddingHorizontal: 12, justifyContent: 'space-between', alignItems: 'flex-start' },
  c32: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  c34: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  c36: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  c40: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  c42: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  soon: { flexShrink: 0, minHeight: 40, paddingHorizontal: 14, borderRadius: 20, flexDirection: 'row', alignItems: 'center', gap: 6 },
  list: { marginTop: 16, marginHorizontal: 16, borderWidth: 1, borderRadius: 24, paddingTop: 4, paddingBottom: 4, paddingLeft: 14, paddingRight: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 50 },
  arrow: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, borderTopLeftRadius: 36, borderTopRightRadius: 36, paddingTop: 12, paddingHorizontal: 16, gap: 14 },
  moreTile: { flexBasis: 100, flexGrow: 1, maxWidth: '32%', minHeight: 96, borderRadius: 22, alignItems: 'center', justifyContent: 'center', gap: 8 },
  editRow: { minHeight: 54, borderRadius: 27, borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 18 },
  gentle: { marginTop: 14, marginHorizontal: 16, borderRadius: 24, paddingVertical: 14, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 12 },
  prog: { marginTop: 12, marginHorizontal: 16, borderWidth: 1, borderRadius: 24, paddingVertical: 14, paddingHorizontal: 16, gap: 10 },
  habit: { minHeight: 64, borderWidth: 1, borderRadius: 20, paddingVertical: 10, paddingRight: 10, paddingLeft: 12, flexDirection: 'row', alignItems: 'center', gap: 12 },
  count: { minHeight: 44, paddingHorizontal: 12, borderRadius: 22, borderWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 4 },
  hbox: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  input: { marginTop: 14, marginHorizontal: 16, minHeight: 54, borderWidth: 1, borderRadius: 27, paddingLeft: 18, paddingRight: 5, flexDirection: 'row', alignItems: 'center', gap: 8 },
  addBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  tip: { marginTop: 12, marginHorizontal: 16, borderRadius: 22, paddingVertical: 12, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 12 },
  tabs: { marginTop: 12, marginHorizontal: 16, borderWidth: 1, borderRadius: 22, padding: 4, flexDirection: 'row', gap: 4 },
  tab: { flex: 1, minHeight: 40, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  task: { minHeight: 60, borderWidth: 1, borderRadius: 20, paddingVertical: 10, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 12 },
  tbox: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  tag: { flexShrink: 0, fontSize: 11, fontFamily: F[800], paddingVertical: 5, paddingHorizontal: 9, borderRadius: 10, overflow: 'hidden' },
});
