// Skin (forecast + diary, pattern, shelf), Move, Eat, Habits and To-dos areas (boards G2Skin, G2Move, G2Eat,
// G2Habits, G2Todos).
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { router } from 'expo-router';
import { Text } from '@/ui/Text';
import { F, useTheme } from '@/theme/theme';
import { useStore } from '@/state/store';
import { energyTip, mealFor, skinFor, tipKind, whyMove, workoutsFor } from '@/lib/tips';
import { isSample, todoTab } from '@/lib/habits';
import { useUndo } from '@/ui/Undo';
import { Icon, IconName } from '@/ui/Icon';
import { Float, Tap } from '@/ui/motion';
import { AreaHero, CheckRow, LABEL, SectionHead, Sparkle, Tint, st, useTints } from './parts';
import { skinPattern } from '@/lib/skin';
import { moveOn } from '@/lib/daySummary';
import { ActivitySheet } from '@/ui/ActivitySheet';

const useTip = () => { const { s } = useStore(); return tipKind(s, s.today); };

export function SkinArea() {
  const t = useTheme();
  const tints = useTints();
  const { s } = useStore();
  const pc = skinFor(useTip());
  const pat = skinPattern(s.cycle, s.skin);
  // Her skin tools, right on Today (diary, pattern, shelf).
  const tools: [string, string, string, Tint, IconName, boolean][] = [
    ['/skin-diary', 'Skin diary', s.skin[s.today] ? 'Logged today' : 'Log today', tints.skin, 'diary', false],
    ['/skin-pattern', 'Your pattern', pat.ready ? 'New insight' : `${pat.logs} of 14 logs`, tints.lut, 'chart', pat.ready],
    ['/shelf', 'My shelf', `${s.shelf.length} product${s.shelf.length === 1 ? '' : 's'}`, tints.eat, 'sparkle', false],
  ];
  return (
    <>
      <AreaHero tint={tints.skin} label="Skin forecast" title={pc.title} line={pc.text} deco={170}>
        <Float style={{ position: 'absolute', right: 26, top: 22, opacity: t.dark ? 0.55 : 1 }}><Sparkle size={60} color={t.dark ? tints.skin.ink : t.card} /></Float>
        <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
          {pc.chips.map((c) => <Text key={c} style={[st.chip, { backgroundColor: t.card, color: tints.skin.ink }]}>{c}</Text>)}
        </View>
      </AreaHero>
      <View style={[st.list, { marginTop: 12, gap: 10 }]}>
        {tools.map(([href, title, sub, tint, icon, dot]) => (
          <Tap key={href} accessibilityRole="link" accessibilityLabel={`${title}, ${sub}`} onPress={() => router.push(href as any)} style={[a.tool, { backgroundColor: t.card, borderColor: t.line }]}>
            <View style={[a.ic52, { backgroundColor: tint.bg }]}><Icon name={icon} size={24} color={tint.chip} /></View>
            <View style={{ flex: 1, gap: 2 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Text style={{ fontSize: 16, fontFamily: F[800], color: t.ink }}>{title}</Text>
                {dot && <View accessibilityLabel="New" style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: t.phase.period }} />}
              </View>
              <Text style={{ fontSize: 13, fontFamily: F[600], color: t.muted }}>{sub}</Text>
            </View>
            <Icon name="chevR" size={18} color={t.muted} />
          </Tap>
        ))}
      </View>
    </>
  );
}

export function MoveArea() {
  const t = useTheme();
  const tints = useTints();
  const tip = useTip();
  const [w, alt] = workoutsFor(tip);
  const { s } = useStore();
  const [logging, setLogging] = useState(false);
  const mv = moveOn(s, s.today);
  return (
    <>
      <View style={[a.moveHero, { backgroundColor: tints.move.bg }]}>
        <Float style={{ position: 'absolute', right: -10, top: 14 }}>
          <Svg width={200} height={150} viewBox="0 0 200 150">
            <Circle cx={90} cy={75} r={60} fill={tints.move.deco} />
            <Circle cx={140} cy={70} r={48} fill={t.phase.follicular} fillOpacity={0.45} />
            <Circle cx={60} cy={30} r={5} fill={t.card} />
          </Svg>
        </Float>
        <Text style={[LABEL, { color: tints.move.ink }]}>Move · today</Text>
        <Text style={[st.heroTitle, { marginTop: 'auto', color: tints.move.ink }]}>{w.title}</Text>
        <Text style={{ fontSize: 14, fontFamily: F[600], color: tints.move.ink }}>{`${w.min} min · ${w.sub}`}</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Tap accessibilityRole="button" onPress={() => router.push({ pathname: '/player', params: { w: w.id } })} style={[a.pill, { backgroundColor: '#2B1B26', paddingLeft: 14, paddingRight: 18 }]}>
            <Icon name="play" size={16} color={t.accent} width={2.4} />
            <Text style={{ fontSize: 14, fontFamily: F[800], color: '#FFFFFF' }}>Start</Text>
          </Tap>
          <Tap accessibilityRole="link" onPress={() => router.push('/workouts')} style={[a.pill, { backgroundColor: t.card, paddingHorizontal: 16 }]}>
            <Icon name="swap" size={16} color={tints.move.ink} width={2} />
            <Text style={{ fontSize: 14, fontFamily: F[800], color: tints.move.ink }}>Swap</Text>
          </Tap>
        </View>
      </View>
      <View style={[st.card, a.why, { backgroundColor: t.card, borderColor: t.line }]}>
        <View style={[st.circle34, { backgroundColor: tints.lut.bg }]}><Icon name="today" size={18} color={t.hero.luteal.lab} /></View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={{ fontSize: 14, fontFamily: F[800], color: t.ink }}>Why today</Text>
          <Text style={{ fontSize: 13, fontFamily: F[600], lineHeight: 18.2, color: t.muted }}>{whyMove(tip)}</Text>
        </View>
      </View>
      <Tap accessibilityRole="link" onPress={() => router.push({ pathname: '/player', params: { w: alt.id } })} style={[st.card, a.alt, { backgroundColor: t.card, borderColor: t.line }]}>
        <View style={[st.circle34, { backgroundColor: tints.move.bg }]}><Icon name="work" size={18} color={tints.move.ink} /></View>
        <View style={{ flex: 1, gap: 1 }}>
          <Text style={{ fontSize: 14, fontFamily: F[800], color: t.ink }}>{`Or try: ${alt.title}`}</Text>
          <Text style={{ fontSize: 12, fontFamily: F[600], color: t.muted }}>{`${alt.min} min · ${alt.sub}`}</Text>
        </View>
        <Icon name="chevR" size={16} color={t.muted} />
      </Tap>
      <Tap accessibilityRole="button" onPress={() => setLogging(true)} style={[st.card, a.alt, { backgroundColor: t.card, borderColor: t.line }]}>
        <View style={[st.circle34, { backgroundColor: t.bg, borderWidth: 1, borderColor: t.line }]}><Icon name="plus" size={16} color={t.ink} width={2.2} /></View>
        <View style={{ flex: 1, gap: 1 }}>
          <Text style={{ fontSize: 14, fontFamily: F[800], color: t.ink }}>Log your own activity</Text>
          <Text style={{ fontSize: 12, fontFamily: F[600], color: t.muted }}>{mv.count ? `${mv.min} min logged today` : 'Walk, run, yoga, gym…'}</Text>
        </View>
        <Icon name="chevR" size={16} color={t.muted} />
      </Tap>
      {logging && <ActivitySheet day={s.today} onClose={() => setLogging(false)} />}
    </>
  );
}

export function EatArea() {
  const t = useTheme();
  const tints = useTints();
  const { s, dispatch } = useStore();
  const meal = mealFor(useTip());
  const done = s.foodDone[s.today] ?? [];
  return (
    <>
      <AreaHero tint={tints.eat} label="Eat · today" title={meal.title} line={meal.short} decoAt={-36}>
        <Float style={{ position: 'absolute', right: 24, top: 24 }}>
          <Svg width={64} height={64} viewBox="0 0 64 64">
            <Circle cx={26} cy={34} r={20} fill={t.card} />
            <Circle cx={42} cy={28} r={14} fill={t.phase.ovulation} fillOpacity={0.6} />
          </Svg>
        </Float>
      </AreaHero>
      <SectionHead a="Pick " b="one" right={`${done.length} / ${meal.items.length} tried`} />
      <View style={st.list}>
        {meal.items.map(([x, y], i) => (
          <CheckRow key={x} title={x} sub={y} on={done.includes(i)} fill={t.phase.ovulation} mark="#2B1B26" onPress={() => dispatch({ type: 'food', i })} />
        ))}
      </View>
    </>
  );
}


export { HabitsGrid as HabitsArea } from './HabitsGrid';

export function TodosArea() {
  const t = useTheme();
  const tints = useTints();
  const { s, dispatch } = useStore();
  const undo = useUndo();
  const tip = useTip();
  const open = todoTab(s.todos, 0, s.today).filter((x) => !x.done);
  const tag = { High: tints.move, Medium: tints.eat, Low: tints.lut } as const;
  return (
    <>
      <AreaHero tint={tints.move} label="To-dos · today" title={open.length ? `${open.length} left` : 'All clear'} line={energyTip(tip)} />
      <View style={[st.list, { marginTop: 12 }]}>
        {open.slice(0, 4).map((x) => (
          <Tap key={x.id} accessibilityRole="checkbox" accessibilityState={{ checked: false }} accessibilityLabel={x.t} onPress={() => { dispatch({ type: 'toggleTodo', id: x.id }); undo.show('Task done', () => dispatch({ type: 'toggleTodo', id: x.id })); }}
            style={[st.row, { backgroundColor: t.card, borderColor: t.line, padding: 14 }]}>
            <View style={[st.box, { borderWidth: 1.5, borderColor: t.check }]} />
            <Text raw={!isSample(x.id)} style={{ flex: 1, minWidth: 0, fontSize: 14, fontFamily: F[800], color: t.ink }}>{x.t}</Text>
            <Text style={[a.tag, { backgroundColor: tag[x.e].bg, color: tag[x.e].chip }]}>{x.e} energy</Text>
          </Tap>
        ))}
        <Tap accessibilityRole="link" onPress={() => router.push('/todos')} style={[a.add, { borderColor: t.check }]}>
          <Icon name="plus" size={16} color={t.muted} width={2.2} />
          <Text style={{ fontSize: 14, fontFamily: F[800], color: t.muted }}>{open.length > 4 ? `Add a task or see all ${open.length}` : 'Add a task'}</Text>
        </Tap>
      </View>
    </>
  );
}

const a = StyleSheet.create({
  tool: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderWidth: 1, borderRadius: 26 },
  ic52: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  moveHero: { marginTop: 16, marginHorizontal: 16, borderRadius: 32, padding: 22, overflow: 'hidden', gap: 14, height: 300 },
  pill: { minHeight: 44, borderRadius: 22, flexDirection: 'row', alignItems: 'center', gap: 8 },
  why: { padding: 16, flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  alt: { paddingVertical: 14, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 12 },
  track: { height: 8, borderRadius: 4, overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4 },
  tag: { fontSize: 11, fontFamily: F[800], paddingVertical: 4, paddingHorizontal: 8, borderRadius: 9, overflow: 'hidden' },
  add: { minHeight: 52, borderRadius: 22, borderWidth: 1.5, borderStyle: 'dashed', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
});
