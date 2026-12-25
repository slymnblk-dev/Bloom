// Workouts, Player, Food, Insights: match boards Move, Player, Eat, Insights, InsightsEmpty (+ Dark).
import React, { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Text } from '@/ui/Text';
import Svg, { Circle, Path } from 'react-native-svg';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated from 'react-native-reanimated';
import { F, useTheme } from '@/theme/theme';
import { useStore } from '@/state/store';
import { cycleInfo } from '@/lib/cycle';
import { PHASE_SHORT } from '@/lib/content';
import type { Workout } from '@/lib/plans';
import { tipKind, whyMove, workoutById, workoutsFor } from '@/lib/tips';
import { insights } from '@/lib/insights';
import { initial } from '@/lib/name';
import { useScreenOn } from '@/lib/useScreenOn';
import { Icon, PathIcon } from '@/ui/Icon';
import { Breathe, Float, GrowX, Rise, Tap, usePop } from '@/ui/motion';
import { Cta, useTop } from '@/ui/Onboard';
import { useDay } from '@/state/useDay';
import { DayBanner, backToCalendar } from '@/ui/DayBanner';
import { mealOn } from '@/lib/daySummary';

const LABEL = { fontSize: 12, fontFamily: F[800], letterSpacing: 0.96, textTransform: 'uppercase' } as const;
const HEART = 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z';
const toToday = () => router.navigate('/');

function useTip() {
  const { s } = useStore();
  // The phase chip only shows when phases apply to her (see tips.ts).
  const tip = tipKind(s, s.today);
  const info = tip === 'steady' || tip === 'pregnant' ? null : cycleInfo(s.cycle, s.today);
  return { info, tip };
}

function Why({ text }: { text: string }) {
  const t = useTheme();
  return (
    <Rise delay={50} style={[st.why, { backgroundColor: t.panel }]}>
      <Text style={[LABEL, { color: t.panelLabel }]}>Why today</Text>
      <Text style={{ fontSize: 14, fontFamily: F[600], lineHeight: 19.6, color: t.onTintLut }}>{text}</Text>
    </Rise>
  );
}

// ---- Workouts ----------------------------------------------------------------------
export function Workouts() {
  const t = useTheme();
  const { s, dispatch } = useStore();
  const insets = useSafeAreaInsets();
  const { info, tip } = useTip();
  const [alt, setAlt] = useState(false);
  const w = workoutsFor(tip)[alt ? 1 : 0];
  const fav = s.favWorkouts.includes(w.id);
  const pop = usePop(fav, 1.15);
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
        <Rise delay={0} style={[st.hero, { paddingTop: Math.max(50, insets.top + 6), paddingBottom: 22, backgroundColor: t.tintFoll }]}>
          <View style={[st.deco, { backgroundColor: t.hero.follicular.deco }]} />
          <View style={[st.deco2, { backgroundColor: t.dark ? '#5E3A2B' : '#FFC3A8' }]} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Tap accessibilityRole="button" accessibilityLabel="Back to today" onPress={toToday} style={[st.round, { backgroundColor: t.card }]}><Icon name="chevL" size={18} color={t.ink} width={2} /></Tap>
            <Tap accessibilityRole="button" accessibilityLabel="Save workout" accessibilityState={{ selected: fav }} onPress={() => dispatch({ type: 'favWorkout', id: w.id })} style={[st.round, { backgroundColor: t.card }]}>
              <Animated.View style={pop}>
                <Svg width={18} height={18} viewBox="0 0 24 24" fill={fav ? '#E0567F' : 'none'} stroke={t.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><Path d={HEART} /></Svg>
              </Animated.View>
            </Tap>
          </View>
          {info && <Text style={[st.chip, { color: t.onTintLut, backgroundColor: t.tintLut }]}>{PHASE_SHORT[info.phase]} · day {info.day}</Text>}
          <View style={{ gap: 4 }}>
            <Text accessibilityRole="header" style={{ fontFamily: F.serifItalic, fontSize: 50, lineHeight: 50, color: t.ink }}>{w.title}</Text>
            <Text style={{ fontSize: 14, fontFamily: F[600], color: t.onTintFoll }}>{w.sub}</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {([[`${w.min} min`, 'Duration'], [w.intensity, 'Intensity'], [w.gear, 'Equipment']] as const).map(([v, l]) => (
              <View key={l} style={[st.stat, { backgroundColor: t.card }]}>
                <Text style={{ fontSize: 16, fontFamily: F[800], color: t.ink }}>{v}</Text>
                <Text style={{ fontSize: 12, fontFamily: F[600], color: t.muted }}>{l}</Text>
              </View>
            ))}
          </View>
        </Rise>
        <Why text={whyMove(tip)} />
        <Rise delay={100} style={{ paddingTop: 16, paddingHorizontal: 24 }}>
          <Text style={{ fontFamily: F.serif, fontSize: 24, lineHeight: 24, paddingBottom: 6, color: t.ink }}>{w.moves.length} <Text style={{ fontFamily: F.serifItalic }}>moves</Text></Text>
          {w.moves.map((m, k) => (
            <View key={m.name + k} style={[st.move, { borderBottomColor: t.line }]}>
              <View style={[st.num, { backgroundColor: t.tintFoll }]}><Text style={{ fontSize: 13, fontFamily: F[800], color: t.onTintFoll }}>{k + 1}</Text></View>
              <Text style={{ fontSize: 15, fontFamily: F[700], flexGrow: 1, flexShrink: 1, color: t.ink }}>{m.name}</Text>
              <Text style={{ fontSize: 13, fontFamily: F[700], color: t.muted }}>{Math.round(m.sec / 60)} min</Text>
            </View>
          ))}
        </Rise>
      </ScrollView>
      <View style={[st.actions, { bottom: Math.max(26, insets.bottom + 6) }]}>
        <Tap accessibilityRole="button" accessibilityLabel="Swap workout" onPress={() => setAlt(!alt)} style={[st.swap, { backgroundColor: t.card, borderColor: t.line }]}>
          <PathIcon d="M4 9h13l-3-3M20 15H7l3 3" size={22} color={t.ink} />
          <Text style={{ fontSize: 15, fontFamily: F[800], color: t.ink }}>Swap</Text>
        </Tap>
        <Tap accessibilityRole="button" onPress={() => router.push({ pathname: '/player', params: { w: w.id } })} style={[st.start, { backgroundColor: t.action }]}>
          <Svg width={16} height={16} viewBox="0 0 24 24" fill={t.plusOnAction}><Path d="M8 5v14l11-7z" /></Svg>
          <Text style={{ fontSize: 16, fontFamily: F[800], color: t.onAction }}>Start workout</Text>
        </Tap>
      </View>
    </View>
  );
}

// ---- Player ------------------------------------------------------------------------------
export function Player() {
  const t = useTheme();
  const { dispatch } = useStore();
  const { top } = useTop();
  const { height } = useWindowDimensions();
  const { w: id } = useLocalSearchParams<{ w?: string }>();
  const { tip } = useTip();
  const w: Workout = workoutById(id) ?? workoutsFor(tip)[0];
  const [i, setI] = useState(0);
  const [left, setLeft] = useState(w.moves[0].sec);
  const [paused, setPaused] = useState(false);
  const [done, setDone] = useState(false);
  const ref = useRef({ i, left, paused, done });
  ref.current = { i, left, paused, done };
  useScreenOn(!paused && !done);
  const go = (step: number) => {
    const j = ref.current.i + step;
    if (j < 0) return;
    if (ref.current.done) return; // a double tap must not count the workout twice
    if (j >= w.moves.length) { ref.current.done = true; setDone(true); dispatch({ type: 'workoutDone', id: w.id }); return; }
    setI(j); setLeft(w.moves[j].sec);
  };
  useEffect(() => {
    const timer = setInterval(() => {
      const c = ref.current;
      if (c.paused || c.done) return;
      if (c.left > 1) setLeft(c.left - 1); else go(1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);
  const m = w.moves[i], nx = w.moves[i + 1];
  const ring = Math.min(270, Math.max(150, height - 470)); // smaller ring on small phones
  const frac = 1 - left / m.sec;
  const clock = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
  if (done) {
    return (
      <View style={{ flex: 1, backgroundColor: t.bg }}>
        <View style={{ paddingTop: top, paddingHorizontal: 20 }}><View style={{ minHeight: 44 }} /></View>
        <View style={{ alignItems: 'center', paddingTop: 60, paddingHorizontal: 28, gap: 14 }}>
          <Breathe>
            <Svg width={200} height={200} viewBox="0 0 200 200" accessibilityLabel="A bloom of circles, celebrating">
              <Circle cx={76} cy={76} r={48} fill={t.tintPeriod} /><Circle cx={124} cy={76} r={48} fill={t.tintFoll} opacity={0.9} />
              <Circle cx={124} cy={124} r={48} fill={t.tintOv} opacity={0.9} /><Circle cx={76} cy={124} r={48} fill={t.tintLut} opacity={0.9} />
              <Circle cx={100} cy={100} r={26} fill={t.action} /><Path d="M89 100l8 8 15-16" fill="none" stroke={t.plusOnAction} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
            </Svg>
          </Breathe>
          <Text style={{ fontFamily: F.serif, fontSize: 46, lineHeight: 46, color: t.ink, textAlign: 'center' }}>Beautifully <Text style={{ fontFamily: F.serifItalic }}>done.</Text></Text>
          <Text style={{ fontSize: 15, fontFamily: F[600], color: t.muted, lineHeight: 21.75, textAlign: 'center' }}>{w.min} {w.adj} minutes for your body. That counts.</Text>
        </View>
        <View style={{ position: 'absolute', left: 20, right: 20, bottom: 30 }}><Cta label="Back to today" arrow={false} onPress={() => router.dismissTo('/')} /></View>
      </View>
    );
  }
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <View style={{ paddingTop: top, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Tap accessibilityRole="button" accessibilityLabel="Close workout" onPress={() => (router.canGoBack() ? router.back() : toToday())} style={[st.round, { backgroundColor: t.card, borderWidth: 1, borderColor: t.line }]}>
          <Icon name="close" size={18} color={t.ink} width={2} />
        </Tap>
        <Text style={{ fontSize: 13, fontFamily: F[800], color: t.muted }}>{w.title}</Text>
        <View style={{ width: 44 }} />
      </View>
      <View style={{ alignItems: 'center' }}>
        <View style={{ flexDirection: 'row', gap: 6, marginTop: 18 }} accessibilityLabel={`Move ${i + 1} of ${w.moves.length}`}>
          {w.moves.map((_, k) => <View key={k} style={{ height: 6, borderRadius: 3, width: k === i ? 28 : 6, backgroundColor: k <= i ? t.action : t.dark ? '#5A4650' : '#E4CBD3' }} />)}
        </View>
        <View style={{ width: ring, height: ring, marginTop: ring < 270 ? 14 : 26 }}>
          <Svg width={ring} height={ring} viewBox="0 0 270 270">
            <Circle cx={135} cy={135} r={118} fill={t.tintFoll} />
            <Circle cx={135} cy={135} r={118} fill="none" stroke={t.hero.follicular.deco} strokeWidth={14} />
            <Circle cx={135} cy={135} r={118} fill="none" stroke={t.action} strokeWidth={14} strokeDasharray="741" strokeDashoffset={741 * (1 - frac)} transform="rotate(-90 135 135)" />
          </Svg>
          <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center', gap: 4 }]}>
            <Text style={{ fontFamily: F.serif, fontSize: 64, lineHeight: 64, color: t.ink }}>{clock}</Text>
            <Text style={[LABEL, { fontSize: 13, letterSpacing: 1.04, color: t.onTintFoll }]}>Move {i + 1} of {w.moves.length}</Text>
          </View>
        </View>
        <Text style={{ marginTop: ring < 270 ? 14 : 26, fontFamily: F.serifItalic, fontSize: ring < 200 ? 28 : 38, lineHeight: ring < 200 ? 30 : 39.9, textAlign: 'center', paddingHorizontal: 24, color: t.ink }}>{m.name}</Text>
        <Text style={{ marginTop: 8, fontSize: 14, fontFamily: F[600], color: t.muted, textAlign: 'center', paddingHorizontal: 40, lineHeight: 20.3 }}>{m.cue}</Text>
        {nx && ring >= 200 && (
          <View style={[st.next, { backgroundColor: t.card, borderColor: t.line }]}>
            <Text style={[LABEL, { color: t.muted }]}>Up next</Text>
            <Text style={{ fontSize: 14, fontFamily: F[800], color: t.ink }}>{nx.name}</Text>
          </View>
        )}
      </View>
      <View style={st.controls}>
        <Tap accessibilityRole="button" accessibilityLabel="Previous move" onPress={() => go(-1)} style={[st.ctrl, { backgroundColor: t.card, borderColor: t.line }]}><PathIcon d="M19 5L9 12l10 7zM5 5v14" color={t.ink} /></Tap>
        <Tap accessibilityRole="button" accessibilityLabel={paused ? 'Resume' : 'Pause'} onPress={() => setPaused(!paused)} style={[st.play, { backgroundColor: t.action }]}>
          <Svg width={28} height={28} viewBox="0 0 24 24" fill={t.plusOnAction}><Path d={paused ? 'M8 5v14l11-7z' : 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z'} /></Svg>
        </Tap>
        <Tap accessibilityRole="button" accessibilityLabel="Next move" onPress={() => go(1)} style={[st.ctrl, { backgroundColor: t.card, borderColor: t.line }]}><PathIcon d="M5 5l10 7-10 7zM19 5v14" color={t.ink} /></Tap>
      </View>
    </View>
  );
}

// ---- Food ----------------------------------------------------------------------------------
export function Food() {
  const t = useTheme();
  const { s, dispatch } = useStore();
  const insets = useSafeAreaInsets();
  const { day, past } = useDay();
  const today = useTip();
  // A past day shows that day's ideas (they follow the phase), so ticks match what she saw.
  const { meal } = mealOn(s, day);
  const info = past ? null : today.info;
  const done = s.foodDone[day] ?? [];
  const leave = () => (past ? backToCalendar(day) : toToday());
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
        <Rise delay={0} style={[st.hero, { paddingTop: Math.max(50, insets.top + 6), paddingBottom: 24, backgroundColor: t.tintOv }]}>
          <View style={[st.deco, { backgroundColor: t.hero.ovulation.deco }]} />
          <View><Tap accessibilityRole="button" accessibilityLabel="Back" onPress={leave} style={[st.round, { backgroundColor: t.card, borderWidth: 1, borderColor: t.line }]}><Icon name="chevL" size={18} color={t.ink} width={2} /></Tap></View>
          {info && <Text style={[st.chip, { color: t.onTintLut, backgroundColor: t.tintLut }]}>{PHASE_SHORT[info.phase]} · day {info.day}</Text>}
          <View style={{ gap: 4 }}>
            <Text accessibilityRole="header" style={{ fontFamily: F.serifItalic, fontSize: 46, lineHeight: 46, color: t.ink }}>{meal.title}</Text>
            <Text style={{ fontSize: 14, fontFamily: F[600], color: t.onTintOv }}>{meal.sub}</Text>
          </View>
        </Rise>
        {past && <DayBanner day={day} />}
        <Why text={meal.why} />
        <Rise delay={100} style={{ paddingTop: 16, paddingHorizontal: 16, gap: 8 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', paddingHorizontal: 8, paddingBottom: 2 }}>
            <Text style={{ fontFamily: F.serif, fontSize: 24, lineHeight: 24, color: t.ink }}>Pick <Text style={{ fontFamily: F.serifItalic }}>one</Text></Text>
            <Text style={{ fontSize: 13, fontFamily: F[800], color: t.muted }}>{done.length} / {meal.items.length} tried</Text>
          </View>
          {meal.items.map(([a, b], i) => <Pick key={a} title={a} sub={b} on={done.includes(i)} onPress={() => dispatch({ type: 'food', i, date: day })} />)}
        </Rise>
      </ScrollView>
      <View style={{ position: 'absolute', left: 20, right: 20, bottom: Math.max(30, insets.bottom + 10) }}><Cta label={past ? 'Done' : 'Done for today'} arrow={false} onPress={leave} /></View>
    </View>
  );
}

function Pick({ title, sub, on, onPress }: { title: string; sub: string; on: boolean; onPress: () => void }) {
  const t = useTheme();
  const pop = usePop(!on, 0.92);
  return (
    <Tap accessibilityRole="checkbox" accessibilityLabel={title} accessibilityState={{ checked: on }} onPress={onPress} style={[st.pick, { backgroundColor: t.card, borderColor: t.line }]}>
      <Animated.View style={[st.box, on ? { backgroundColor: t.phase.ovulation } : { backgroundColor: t.bg, borderWidth: 1.5, borderColor: t.check }, pop]}>
        <Icon name="check" size={16} color={on ? '#2B1B26' : 'transparent'} width={3} />
      </Animated.View>
      <View style={{ gap: 2, flexGrow: 1, flexShrink: 1 }}>
        <Text style={{ fontSize: 15, fontFamily: F[800], color: t.ink, opacity: on ? 0.55 : 1, textDecorationLine: on ? 'line-through' : 'none' }}>{title}</Text>
        <Text style={{ fontSize: 13, fontFamily: F[600], color: t.muted }}>{sub}</Text>
      </View>
    </Tap>
  );
}

// ---- Insights (tab) --------------------------------------------------------------------------
export function Insights() {
  const t = useTheme();
  const { s } = useStore();
  const insets = useSafeAreaInsets();
  const ins = insights(s.cycle, s.logs);
  const scale = Math.max(35, ins.max + 1); // long cycles still fit the bar
  const head = (
    <Rise delay={0} style={{ paddingTop: Math.max(54, insets.top + 10), paddingHorizontal: 24, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
      <Text accessibilityRole="header" style={{ fontFamily: F.serifItalic, fontSize: 44, lineHeight: 44, color: t.ink }}>Insights</Text>
      <Tap accessibilityRole="link" accessibilityLabel="Profile" onPress={() => router.push('/profile')} style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: t.tintLut, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontSize: 16, fontFamily: F[800], color: t.onTintLut }}>{initial(s.name)}</Text>
      </Tap>
    </Rise>
  );
  if (ins.done < 2) {
    return (
      <View style={{ flex: 1, backgroundColor: t.bg }}>
        <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
          {head}
          <Rise delay={50} style={[st.empty, { backgroundColor: t.card, borderColor: t.line }]}>
            <Float>
              <Svg width={160} height={110} viewBox="0 0 160 110" accessibilityLabel="Small bloom of circles, still growing">
                <Circle cx={62} cy={55} r={34} fill={t.tintLut} /><Circle cx={98} cy={55} r={34} fill={t.tintFoll} opacity={0.9} />
                <Circle cx={80} cy={55} r={12} fill={t.card} /><Circle cx={80} cy={55} r={4} fill={t.action} /><Circle cx={140} cy={18} r={5} fill={t.accent} />
              </Svg>
            </Float>
            <Text style={{ fontFamily: F.serif, fontSize: 32, lineHeight: 33.6, color: t.ink, textAlign: 'center' }}>Your insights are <Text style={{ fontFamily: F.serifItalic }}>growing</Text></Text>
            <Text style={{ fontSize: 14, fontFamily: F[600], color: t.muted, lineHeight: 20.3, textAlign: 'center' }}>Log 2 full cycles and we’ll show your patterns here.</Text>
            <View style={{ alignSelf: 'stretch', gap: 6, paddingTop: 4 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ fontSize: 13, fontFamily: F[800], color: t.ink }}>Cycles logged</Text>
                <Text style={{ fontSize: 13, fontFamily: F[800], color: t.ink }}>{ins.done} of 2</Text>
              </View>
              <View style={{ height: 10, borderRadius: 5, backgroundColor: t.line, overflow: 'hidden' }}>
                <GrowX style={{ width: `${(ins.done / 2) * 100}%`, height: 10, borderRadius: 5, backgroundColor: t.phase.luteal }} />
              </View>
            </View>
          </Rise>
          <Rise delay={100} style={{ marginTop: 14, marginHorizontal: 16 }}>
            <Tap accessibilityRole="link" onPress={() => router.push('/log')} style={[st.logBtn, { backgroundColor: t.action }]}>
              <Icon name="plus" size={18} color={t.plusOnAction} width={2.2} />
              <Text style={{ fontSize: 16, fontFamily: F[800], color: t.onAction }}>Log today</Text>
            </Tap>
          </Rise>
        </ScrollView>
      </View>
    );
  }
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
        {head}
        <Rise delay={50} style={{ paddingTop: 14, paddingHorizontal: 16, flexDirection: 'row', gap: 10 }}>
          {([['Avg cycle', ins.avg, ins.min === ins.max ? `Always ${ins.avg} days` : `Range ${ins.min}–${ins.max}`, t.tintLut, t.onTintLut], ['Avg period', ins.avgPeriod, ins.steady ? 'Steady' : 'Varies', t.tintPeriod, t.onTintPeriod]] as const).map(([l, v, sub, bg, ink]) => (
            <View key={l} style={[st.statBig, { backgroundColor: bg }]}>
              <Text style={[LABEL, { color: ink }]}>{l}</Text>
              <Text style={{ fontFamily: F.serif, fontSize: 40, lineHeight: 40, color: ink }}>{v} <Text style={{ fontFamily: F.serifItalic, fontSize: 22, lineHeight: 22 }}>days</Text></Text>
              <Text style={{ fontSize: 12, fontFamily: F[700], color: ink }}>{sub}</Text>
            </View>
          ))}
        </Rise>
        <Rise delay={100} style={[st.cyc, { backgroundColor: t.card, borderColor: t.line }]}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <Text style={{ fontFamily: F.serif, fontSize: 24, lineHeight: 24, color: t.ink }}>Last <Text style={{ fontFamily: F.serifItalic }}>{ins.cycles.length} cycles</Text></Text>
            <Text style={{ fontSize: 12, fontFamily: F[700], color: t.muted }}>days</Text>
          </View>
          {ins.cycles.map((c, i) => (
            <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Text style={{ width: 34, fontSize: 12, fontFamily: F[700], color: t.muted }}>{c.m}</Text>
              <View style={{ flexGrow: 1, height: 14, flexDirection: 'row', gap: 2 }}>
                <GrowX style={{ width: `${(c.period / scale) * 100}%`, borderTopLeftRadius: 7, borderBottomLeftRadius: 7, backgroundColor: t.phase.period }} />
                <GrowX style={{ width: `${((c.len - c.period) / scale) * 100}%`, borderTopRightRadius: 7, borderBottomRightRadius: 7, backgroundColor: t.tintLut }} />
              </View>
              <Text style={{ width: 22, textAlign: 'right', fontSize: 13, fontFamily: F[800], color: t.ink }}>{c.len}</Text>
            </View>
          ))}
        </Rise>
        <Rise delay={150} style={[st.pattern, { backgroundColor: t.tintOv }]}>
          <View style={[st.c44, { backgroundColor: t.card }]}><Icon name="energy" size={22} color={t.onTintOv} /></View>
          <View style={{ gap: 2, flex: 1 }}>
            <Text style={[LABEL, { color: t.onTintOv }]}>Your pattern</Text>
            <Text style={{ fontSize: 14, fontFamily: F[700], lineHeight: 18.9, color: t.onTintOv }}>{ins.energyPhase ? `You log high energy most in your ${ins.energyPhase} phase.` : 'Tap High energy in your log on good days to find your pattern.'}</Text>
          </View>
        </Rise>
      </ScrollView>
    </View>
  );
}

const st = StyleSheet.create({
  round: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  hero: { borderBottomLeftRadius: 40, borderBottomRightRadius: 40, paddingHorizontal: 20, overflow: 'hidden', gap: 14 },
  deco: { position: 'absolute', right: -60, top: -30, width: 230, height: 230, borderRadius: 115 },
  deco2: { position: 'absolute', right: 40, top: 120, width: 70, height: 70, borderRadius: 35 },
  chip: { alignSelf: 'flex-start', fontSize: 12, fontFamily: F[800], paddingVertical: 7, paddingHorizontal: 12, borderRadius: 14, overflow: 'hidden' },
  stat: { flex: 1, borderRadius: 18, paddingVertical: 10, paddingHorizontal: 12, gap: 2 },
  why: { marginTop: 14, marginHorizontal: 16, borderRadius: 22, paddingVertical: 14, paddingHorizontal: 16, gap: 4 },
  move: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 48, borderBottomWidth: 1 },
  num: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  actions: { position: 'absolute', left: 16, right: 16, flexDirection: 'row', gap: 10 },
  swap: { minHeight: 58, paddingHorizontal: 18, borderRadius: 29, borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, flexShrink: 0 },
  start: { flexGrow: 1, flexShrink: 1, minHeight: 58, paddingHorizontal: 12, borderRadius: 29, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  next: { marginTop: 22, borderWidth: 1, borderRadius: 20, paddingVertical: 10, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 10 },
  controls: { position: 'absolute', left: 0, right: 0, bottom: 40, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 22 },
  ctrl: { width: 58, height: 58, borderRadius: 29, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  play: { width: 84, height: 84, borderRadius: 42, alignItems: 'center', justifyContent: 'center' },
  pick: { minHeight: 64, borderWidth: 1, borderRadius: 20, paddingVertical: 12, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 12 },
  box: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  empty: { marginTop: 18, marginHorizontal: 16, borderWidth: 1, borderRadius: 32, paddingVertical: 28, paddingHorizontal: 22, alignItems: 'center', gap: 14 },
  logBtn: { minHeight: 58, borderRadius: 29, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  statBig: { flex: 1, borderRadius: 24, paddingVertical: 14, paddingHorizontal: 16, gap: 4 },
  cyc: { marginTop: 10, marginHorizontal: 16, borderWidth: 1, borderRadius: 28, padding: 16, gap: 10 },
  pattern: { marginTop: 10, marginHorizontal: 16, borderRadius: 28, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 14 },
  c44: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
});
