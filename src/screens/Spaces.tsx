// Spaces, Habits, Todos: match boards (+ Dark).
import React, { useState } from 'react';
import { Modal, ScrollView, StyleSheet, View } from 'react-native';
import { Text, TextInput } from '@/ui/Text';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, SlideInDown } from 'react-native-reanimated';
import { F, Theme, useTheme } from '@/theme/theme';
import { useStore } from '@/state/store';
import { SpaceKey, TabKey } from '@/lib/nav';
import { cycleInfo } from '@/lib/cycle';
import { ENERGY_TIP, FLAME, HABIT_PATH, Habit, goalOf, isDone, isGentle, streak, titleOf, todoTab } from '@/lib/habits';
import { WEEKDAYS, parts } from '@/lib/dates';
import { Icon, IconName, PathIcon } from '@/ui/Icon';
import { Rise, Tap, usePop } from '@/ui/motion';
import { Cta, Page, Switch, goBack, useTop } from '@/ui/Onboard';

const LABEL = { fontSize: 12, fontFamily: F[800], letterSpacing: 0.96, textTransform: 'uppercase' } as const;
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
const SP: [SpaceKey | 'cycle', string, string, string][] = [['cycle', 'Cycle', 'Core · always on', 'today'], ['skin', 'Skin', 'Forecast + routines', 'skin'], ['work', 'Move', 'Moves by phase', 'work'], ['food', 'Eat', 'What to eat when', 'food'], ['mood', 'Mood', 'On the Cycle area', 'mood'], ['habit', 'Habits', 'Gentle streaks', 'habit'], ['todo', 'To-dos', 'Energy-smart lists', 'todo']];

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
      <Rise delay={150} style={{ paddingTop: 14, paddingHorizontal: 24, gap: 8 }}>
        <Text style={[LABEL, { color: t.muted }]}>Coming soon · tap to get notified</Text>
        <View style={{ flexDirection: 'row', gap: 8, overflow: 'hidden' }}>
          {['Face yoga', 'Style', 'Hair', 'Makeup'].map((l) => {
            const on = s.notify.includes(l);
            return (
              <Tap key={l} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => dispatch({ type: 'notify', label: l })}
                style={[st.soon, on ? { backgroundColor: t.tintLut, borderWidth: 1, borderColor: t.tintLut } : { borderWidth: 1, borderStyle: 'dashed', borderColor: t.check }]}>
                {on && <Icon name="check" size={14} color={t.onTintLut} width={2.6} />}
                <Text style={{ fontSize: 13, fontFamily: F[800], color: on ? t.onTintLut : t.ink }}>{l}</Text>
              </Tap>
            );
          })}
        </View>
      </Rise>
    </Page>
  );
}

function TabHeader({ title, plus }: { title: string; plus?: () => void }) {
  const t = useTheme();
  const { s } = useStore();
  const insets = useSafeAreaInsets();
  return (
    <Rise delay={0} style={{ paddingTop: Math.max(54, insets.top + 10), paddingHorizontal: 24, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
      <Text accessibilityRole="header" style={{ fontFamily: F.serifItalic, fontSize: 44, lineHeight: 44, color: t.ink }}>{title}</Text>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {plus && <Tap accessibilityRole="button" accessibilityLabel="New habit" onPress={plus} style={[st.round, { backgroundColor: t.card, borderColor: t.line }]}><Icon name="plus" size={18} color={t.ink} width={2} /></Tap>}
        <Tap accessibilityRole="link" accessibilityLabel="Profile" onPress={() => router.push('/profile')} style={[st.round, { borderWidth: 0, backgroundColor: t.tintLut }]}>
          <Text style={{ fontSize: 16, fontFamily: F[800], color: t.onTintLut }}>{s.name ? s.name[0].toUpperCase() : '·'}</Text>
        </Tap>
      </View>
    </Rise>
  );
}

export function useHabitsToday() {
  const { s } = useStore();
  const gentle = isGentle(s.gentle, s.cycle, s.today);
  const done = s.habits.filter((h) => isDone(h, s.habitLog, s.today, gentle));
  return { gentle, done, total: s.habits.length };
}

export function Habits() {
  const t = useTheme();
  const { s, dispatch } = useStore();
  const [adding, setAdding] = useState(false);
  const { gentle, done, total } = useHabitsToday();
  const phase = cycleInfo(s.cycle, s.today)?.phase;
  const tip = phase === 'luteal' || phase === 'period' ? `${phase === 'luteal' ? 'Luteal' : 'Period'} days: goals are lighter and your streaks stay safe.` : 'On low-energy days, goals get lighter and streaks stay safe.';
  const pct = total ? Math.round((done.length / total) * 100) : 0;
  const tints = { lut: t.tintLut, foll: t.tintFoll, ov: t.tintOv, period: t.tintPeriod };
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
        <TabHeader title="Habits" plus={() => setAdding(true)} />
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
            <Text style={{ fontFamily: F.serif, fontSize: 26, lineHeight: 26, color: t.ink }}>{done.length} of {total} <Text style={{ fontFamily: F.serifItalic }}>today</Text></Text>
            <Text style={{ fontSize: 13, fontFamily: F[800], color: t.muted }}>{pct}%</Text>
          </View>
          <View style={{ height: 10, borderRadius: 5, backgroundColor: t.line, overflow: 'hidden' }}>
            <View style={{ width: `${pct}%`, height: 10, borderRadius: 5, backgroundColor: t.phase.luteal }} />
          </View>
        </Rise>
        <Rise delay={150} style={{ marginTop: 12, marginHorizontal: 16, gap: 8 }}>
          {s.habits.map((h) => <HabitRow key={h.id} h={h} gentle={gentle} tint={tints[h.tint]} />)}
        </Rise>
      </ScrollView>
      {adding && <NameSheet title="habit" placeholder="e.g. Evening walk" onClose={() => setAdding(false)} onAdd={(name) => { dispatch({ type: 'addHabit', habit: { id: 'h' + Date.now(), title: name, icon: 'habit', tint: 'foll' } }); setAdding(false); }} />}
    </View>
  );
}

function HabitRow({ h, gentle, tint }: { h: Habit; gentle: boolean; tint: string }) {
  const t = useTheme();
  const { s, dispatch } = useStore();
  const v = s.habitLog[s.today]?.[h.id] ?? 0;
  const goal = goalOf(h, gentle);
  const on = v >= goal;
  const n = streak(h, s.habitLog, s.today, s.gentle, s.cycle);
  const meta = h.goal ? `${on ? 'Done' : 'Glasses'} · ${n}-day streak` : n ? `${n}-day streak` : 'New · start today';
  const pop = usePop(on, 1);
  const shrink = usePop(!on, 0.9);
  return (
    <View style={[st.habit, { backgroundColor: t.card, borderColor: t.line }]}>
      <View style={[st.c40, { backgroundColor: tint }]}><PathIcon d={HABIT_PATH[h.icon]} size={20} color={t.ink} /></View>
      <View style={{ gap: 2, flexGrow: 1, flexShrink: 1 }}>
        <Text style={{ fontSize: 15, fontFamily: F[800], color: t.ink, opacity: on ? 0.55 : 1, textDecorationLine: on ? 'line-through' : 'none' }}>{titleOf(h, gentle)}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <PathIcon d={FLAME} size={13} color="#E07A4F" width={2} />
          <Text style={{ fontSize: 12, fontFamily: F[700], color: t.muted }}>{meta}</Text>
        </View>
      </View>
      {h.goal && on && <Text style={{ fontSize: 13, fontFamily: F[800], color: t.muted, paddingHorizontal: 6 }}>{v} / {goal}</Text>}
      {h.goal && !on && (
        <Tap accessibilityRole="button" accessibilityLabel="Add a glass" onPress={() => dispatch({ type: 'habit', id: h.id, value: Math.min(goal, v + 1) })} style={[st.count, { borderColor: t.line, backgroundColor: t.bg }]}>
          <Icon name="plus" size={14} color={t.ink} width={2.2} />
          <Text style={{ fontSize: 13, fontFamily: F[800], color: t.ink }}>{v} / {goal}</Text>
        </Tap>
      )}
      <Tap accessibilityRole="checkbox" accessibilityLabel={titleOf(h, gentle)} accessibilityState={{ checked: on }} onPress={() => dispatch({ type: 'habit', id: h.id, value: on ? (h.goal ? goal - 1 : 0) : goal })} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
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
  const phase = cycleInfo(s.cycle, s.today)?.phase ?? 'follicular';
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
          <Text style={{ flex: 1, fontSize: 13, fontFamily: F[700], lineHeight: 18.2, color: t.onTintFoll }}>{ENERGY_TIP[phase]}</Text>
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
              <Tap key={x.id} accessibilityRole="checkbox" accessibilityLabel={x.t} accessibilityState={{ checked: x.done }} onPress={() => dispatch({ type: 'toggleTodo', id: x.id })} style={[st.task, { backgroundColor: t.card, borderColor: t.line }]}>
                <View style={[st.tbox, x.done ? { backgroundColor: t.action } : { borderWidth: 1.5, borderColor: t.check, transform: [{ scale: 0.9 }] }]}>
                  <Icon name="check" size={14} color={x.done ? t.onAction : 'transparent'} width={3.2} />
                </View>
                <Text style={{ flexGrow: 1, flexShrink: 1, fontSize: 15, fontFamily: F[700], color: t.ink, opacity: x.done ? 0.5 : 1, textDecorationLine: x.done ? 'line-through' : 'none' }}>{x.t}</Text>
                <Text style={[st.tag, { backgroundColor: bg, color: ink }]}>{x.due && x.due > s.today ? WEEKDAYS[parts(x.due).wd].slice(0, 3) : `${x.e} energy`}</Text>
              </Tap>
            );
          })}
          {list.length === 0 && <Text style={{ padding: 20, textAlign: 'center', fontSize: 14, fontFamily: F[600], color: t.muted }}>Nothing here. Enjoy the calm.</Text>}
        </Rise>
      </ScrollView>
    </View>
  );
}

function NameSheet({ title, placeholder, onClose, onAdd }: { title: string; placeholder: string; onClose: () => void; onAdd: (name: string) => void }) {
  const t = useTheme();
  const [name, setName] = useState('');
  const { bottom } = useTop();
  return (
    <>
      <Animated.View entering={FadeIn.duration(300)} style={[StyleSheet.absoluteFill, { backgroundColor: t.scrim }]}><Tap accessibilityLabel="Close" onPress={onClose} style={{ flex: 1 }} /></Animated.View>
      <Animated.View entering={SlideInDown.duration(450)} style={[st.sheet, { backgroundColor: t.bg, paddingBottom: bottom }]}>
        <View style={{ alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: t.line }} />
        <Text style={{ fontFamily: F.serif, fontSize: 32, lineHeight: 33.6, color: t.ink }}>New <Text style={{ fontFamily: F.serifItalic }}>{title}</Text></Text>
        <TextInput value={name} onChangeText={setName} placeholder={placeholder} placeholderTextColor={t.muted} autoFocus accessibilityLabel={`${title} name`} maxLength={40}
          style={{ minHeight: 50, borderRadius: 16, borderWidth: 1, borderColor: t.line, backgroundColor: t.card, paddingHorizontal: 14, fontSize: 15, fontFamily: F[600], color: t.ink }} />
        <Cta label="Add" arrow={false} disabled={!name.trim()} onPress={() => onAdd(name.trim())} />
      </Animated.View>
    </>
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
