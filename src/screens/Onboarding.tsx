// Onboarding: matches boards Welcome, Goals, Avatar, Body, Setup, Privacy, Policy, Paywall (+ Dark).
import React, { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/ui/Text';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { router } from 'expo-router';
import Animated from 'react-native-reanimated';
import { F, useTheme } from '@/theme/theme';
import { AvatarLook, useStore } from '@/state/store';
import { askPermission } from '@/lib/notify';
import { onCount } from '@/lib/reminders';
import { MONTHS, WEEKDAYS, addDays, parts } from '@/lib/dates';
import { MIN_CYCLE, MAX_CYCLE } from '@/lib/cycle';
import { EXTRA, Icon, PathIcon } from '@/ui/Icon';
import { AvatarFace, HAIRS, STYLES, TONES } from '@/ui/Avatar';
import { Breathe, Float, Rise, Tap, usePop } from '@/ui/motion';
import { BackBtn, Bottom, Cta, LinkBtn, Page, Steps, Switch, goBack, useFade, useTop } from '@/ui/Onboard';

const LABEL = { fontSize: 12, fontFamily: F[800], letterSpacing: 0.96, textTransform: 'uppercase' } as const;
const H1 = (size: number, lh = 1.05) => ({ fontFamily: F.serif, fontSize: size, lineHeight: size * lh });

const Screen = Page;

function useFinish() {
  const { s, dispatch } = useStore();
  return async () => {
    dispatch({ type: 'finishOnboarding' });
    // Close every onboarding step first, so the phone's back button can't return to them.
    if (router.canDismiss()) router.dismissAll();
    router.replace('/');
    // Ask once here, so reminders she turned on can really arrive.
    // If she says no, switch them off so Profile tells the truth.
    if (onCount(s.reminders) > 0 && !(await askPermission().catch(() => false))) {
      dispatch({ type: 'patch', patch: { reminders: { ...s.reminders, period: false, fertile: false, daily: false, workout: false } } });
    }
  };
}

// ---- Welcome ---------------------------------------------------------------
export function Welcome() {
  const t = useTheme();
  const { top } = useTop();
  const finish = useFinish();
  return (
    <Screen>
      <Rise delay={0} style={{ paddingTop: top + 2, paddingHorizontal: 24, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Svg width={34} height={34} viewBox="0 0 34 34" accessibilityLabel="App logo">
          <Circle cx={12} cy={12} r={9} fill={t.accent} />
          <Circle cx={22} cy={12} r={9} fill={t.phase.follicular} opacity={0.85} />
          <Circle cx={22} cy={22} r={9} fill={t.phase.ovulation} opacity={0.85} />
          <Circle cx={12} cy={22} r={9} fill={t.phase.luteal} opacity={0.85} />
        </Svg>
        <Tap accessibilityRole="button" onPress={finish} style={{ paddingVertical: 12, paddingHorizontal: 4 }}>
          <Text style={{ fontSize: 14, fontFamily: F[700], color: t.muted }}>Skip</Text>
        </Tap>
      </Rise>
      <Rise delay={50} style={{ alignItems: 'center', marginTop: 18 }}>
        <Breathe>
          <Svg width={310} height={310} viewBox="0 0 310 310" accessibilityLabel="Four overlapping circles, one for each cycle phase">
            <Circle cx={155} cy={155} r={148} fill="none" stroke={t.ring} strokeWidth={1.2} strokeDasharray="3 7" />
            <Circle cx={117} cy={117} r={72} fill={t.tintPeriod} />
            <Circle cx={193} cy={117} r={72} fill={t.tintFoll} opacity={0.9} />
            <Circle cx={193} cy={193} r={72} fill={t.tintOv} opacity={0.9} />
            <Circle cx={117} cy={193} r={72} fill={t.tintLut} opacity={0.9} />
            <Circle cx={155} cy={155} r={30} fill={t.card} />
            <Circle cx={155} cy={155} r={8} fill={t.action} />
            <Circle cx={260} cy={50} r={7} fill={t.accent} />
            <Circle cx={44} cy={262} r={5} fill={t.phase.luteal} />
          </Svg>
        </Breathe>
      </Rise>
      <Rise delay={100} style={{ paddingTop: 22, paddingHorizontal: 28, gap: 12 }}>
        <Text accessibilityRole="header" style={[H1(50, 1), { letterSpacing: -0.5, color: t.ink }]}>
          <Text style={{ fontFamily: F.serifItalic }}>Your body,</Text>{'\n'}your rhythm.
        </Text>
        <Text style={{ fontSize: 16, fontFamily: F[500], lineHeight: 24, color: t.muted }}>Workouts, food and skin care that follow your cycle, all in one calm place.</Text>
      </Rise>
      <Rise delay={150} style={{ paddingTop: 20, paddingHorizontal: 28, flexDirection: 'row', gap: 6 }}>
        <View style={{ width: 24, height: 8, borderRadius: 4, backgroundColor: t.action }} />
        <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: t.dotOff }} />
        <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: t.dotOff }} />
      </Rise>
      <Bottom>
        <Cta label="Get started" onPress={() => router.push('/goals')} />
        <LinkBtn label="I already have an account" onPress={() => router.push('/restore')} />
      </Bottom>
    </Screen>
  );
}

// ---- Goals (1/5) -------------------------------------------------------------
const GOALS: [string, string][] = [['Energy', 'Feel steady all month'], ['Skin', 'Routines that fit'], ['Fitness', 'Workouts by phase'], ['Food', 'What to eat when'], ['Mood', 'Understand the ups'], ['Period', 'Know what’s coming']];

export function Goals() {
  const t = useTheme();
  const { s, dispatch } = useStore();
  const n = s.goals.length;
  const toggle = (g: string) => dispatch({ type: 'patch', patch: { goals: s.goals.includes(g) ? s.goals.filter((x) => x !== g) : [...s.goals, g] } });
  return (
    <Screen>
      <Steps step={1} back="/welcome" />
      <Rise delay={50} style={{ paddingTop: 26, paddingHorizontal: 24, gap: 8 }}>
        <Text accessibilityRole="header" style={[H1(38), { color: t.ink }]}>What would you like <Text style={{ fontFamily: F.serifItalic }}>help</Text> with?</Text>
        <Text style={{ fontSize: 15, fontFamily: F[600], color: t.muted }}>Pick as many as you like. You can change this later.</Text>
      </Rise>
      <Rise delay={100} style={{ marginTop: 20, marginHorizontal: 16, flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {GOALS.map(([label, sub]) => <GoalTile key={label} label={label} sub={sub} on={s.goals.includes(label)} onPress={() => toggle(label)} />)}
      </Rise>
      <Bottom gap={8} center>
        <Text style={{ fontSize: 13, fontFamily: F[700], color: t.muted }}>{n === 0 ? 'Pick at least one' : `${n} selected`}</Text>
        <View style={{ alignSelf: 'stretch' }}><Cta label="Continue" disabled={n === 0} onPress={() => router.push('/avatar')} /></View>
      </Bottom>
    </Screen>
  );
}

function GoalTile({ label, sub, on, onPress }: { label: string; sub: string; on: boolean; onPress: () => void }) {
  const t = useTheme();
  const [tint, ink, strong] = t.goal[label];
  const pop = usePop(on, 1);
  const dot = usePop(!on, 0.85);
  return (
    <Tap accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={label} onPress={onPress}
      style={[st.goal, on ? { backgroundColor: tint, borderWidth: 1.5, borderColor: strong } : { backgroundColor: t.card, borderWidth: 1, borderColor: t.line }, pop]}>
      <Animated.View style={[st.goalDot, on ? { backgroundColor: strong } : { borderWidth: 1.5, borderColor: t.check }, dot]}>
        <Icon name="check" size={14} color="#FFFFFF" width={3.2} />
      </Animated.View>
      <Text style={{ fontSize: 16, fontFamily: F[800], color: on ? ink : t.ink }}>{label}</Text>
      <Text style={{ fontSize: 12, fontFamily: F[600], opacity: 0.8, color: on ? ink : t.ink }}>{sub}</Text>
    </Tap>
  );
}

// ---- Avatar (2/5) ------------------------------------------------------------
export function AvatarStep() {
  const t = useTheme();
  const { s, dispatch } = useStore();
  const a = s.avatar;
  const set = (p: Partial<typeof a>) => dispatch({ type: 'patch', patch: { avatar: { ...a, ...p } } });
  return (
    <Screen>
      <Steps step={2} back="/goals" />
      <Rise delay={50} style={{ paddingTop: 14, paddingHorizontal: 24, gap: 4 }}>
        <Text accessibilityRole="header" style={[H1(38), { color: t.ink }]}>Make it <Text style={{ fontFamily: F.serifItalic }}>you</Text></Text>
        <Text style={{ fontSize: 14, fontFamily: F[600], color: t.muted }}>Your avatar for the skin diary. Change it anytime.</Text>
      </Rise>
      <AvatarPicker look={a} set={set} />
      <Bottom gap={4}>
        <Cta label="Continue" onPress={() => router.push('/body')} />
        <LinkBtn label="Skip for now" height={40} onPress={() => router.push('/body')} />
      </Bottom>
    </Screen>
  );
}


/** Avatar preview + skin tone + hair (used in onboarding and Edit avatar). */
export function AvatarPicker({ look: a, set }: { look: AvatarLook; set: (p: Partial<AvatarLook>) => void }) {
  const t = useTheme();
  return (
    <>
        <Rise delay={100} style={{ marginTop: 10, alignItems: 'center' }}>
          <View style={{ width: 214, height: 214, borderRadius: 107, backgroundColor: t.panel, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' }}>
            <AvatarFace look={a} />
          </View>
        </Rise>
        <Rise delay={150} style={{ paddingTop: 14, paddingHorizontal: 24, gap: 8 }}>
          <Text style={[LABEL, { color: t.muted }]}>Skin tone</Text>
          <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
            {TONES.map(([label, c], k) => <Swatch key={label} label={label} color={c} size={40} on={a.tone === k} onPress={() => set({ tone: k })} />)}
          </View>
        </Rise>
        <Rise delay={200} style={{ paddingTop: 12, paddingHorizontal: 24, gap: 8 }}>
          <Text style={[LABEL, { color: t.muted }]}>Hair</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {STYLES.map(([k, label]) => {
              const on = a.style === k;
              return (
                <Tap key={k} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => set({ style: k })}
                  style={[st.pill, on ? { backgroundColor: t.action } : { backgroundColor: t.card, borderWidth: 1, borderColor: t.line }]}>
                  <Text style={{ fontSize: 13, fontFamily: F[800], color: on ? t.onAction : t.ink }}>{label}</Text>
                </Tap>
              );
            })}
          </View>
          <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
            {HAIRS.map(([label, c], k) => <Swatch key={label} label={label} color={c} size={34} on={a.hair === k} onPress={() => set({ hair: k })} />)}
          </View>
        </Rise>
    </>
  );
}

function Swatch({ label, color, size, on, onPress }: { label: string; color: string; size: number; on: boolean; onPress: () => void }) {
  const t = useTheme();
  const pop = usePop(on, 1.06);
  return (
    <Tap accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: on }} onPress={onPress}
      style={[{ width: size, height: size, borderRadius: size / 2, backgroundColor: color, boxShadow: on ? `0 0 0 3px ${t.bg}, 0 0 0 5px ${t.ink}` : `inset 0 0 0 1px ${t.swatchInset}` }, pop]} />
  );
}

// ---- Body (3/5) --------------------------------------------------------------
export const LIFE: [string, string, string][] = [
  ['Natural cycle', 'No hormonal birth control', 'Perfect. We follow your phases and tailor tips to each one.'],
  ['Hormonal birth control', 'Pill, ring, patch, implant, shot, hormonal IUD', 'Good to know. Without natural phases, we focus on symptoms, skin and habits instead of phase tips.'],
  ['Trying to conceive', '', 'We will highlight your fertile window. This is not a medical or contraceptive tool.'],
  ['Pregnant', '', 'Congratulations! Predictions pause. Skin, habits and mood still work for you.'],
  ['Perimenopause or menopause', '', 'Cycles can change a lot now. We track symptoms and skin without strict predictions.'],
  ['Not sure', '', 'No problem. Start simple and change this anytime in Profile.'],
];

export function Body() {
  const t = useTheme();
  const { top } = useTop();
  const { s, dispatch } = useStore();
  const fade = useFade(s.lifeStage);
  return (
    <Screen>
      {s.onboarded ? (
        <View style={{ paddingTop: top, paddingHorizontal: 20 }}><BackBtn onPress={() => goBack('/profile')} /></View>
      ) : <Steps step={3} back="/avatar" />}
      <Rise delay={50} style={{ paddingTop: 24, paddingHorizontal: 24, gap: 8 }}>
        <Text accessibilityRole="header" style={[H1(36), { color: t.ink }]}>Which fits you <Text style={{ fontFamily: F.serifItalic }}>right now?</Text></Text>
        <Text style={{ fontSize: 14, fontFamily: F[600], color: t.muted }}>This changes how we read your cycle.</Text>
      </Rise>
      <Rise delay={100} style={{ marginTop: 16, marginHorizontal: 16, gap: 6 }}>
        <View accessibilityRole="radiogroup" accessibilityLabel="Your situation" style={{ gap: 6 }}>
          {LIFE.map(([label, sub], k) => {
            const on = s.lifeStage === k;
            return (
              <Tap key={label} accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={() => dispatch({ type: 'patch', patch: { lifeStage: k } })}
                style={[st.opt, on ? { backgroundColor: t.card, borderWidth: 1.5, borderColor: t.ink } : { borderWidth: 1, borderColor: t.line }]}>
                <View style={{ gap: 1, flexShrink: 1 }}>
                  <Text style={{ fontSize: 15, fontFamily: F[800], color: t.ink }}>{label}</Text>
                  {!!sub && <Text style={{ fontSize: 12, fontFamily: F[600], color: t.muted }}>{sub}</Text>}
                </View>
                <Radio on={on} />
              </Tap>
            );
          })}
        </View>
      </Rise>
      <Animated.View style={[{ marginTop: 12, marginHorizontal: 16, backgroundColor: t.panel, borderRadius: 20, paddingVertical: 12, paddingHorizontal: 16 }, fade]}>
        <Text style={{ fontSize: 13, fontFamily: F[700], lineHeight: 18.2, color: t.onTintLut }}>{LIFE[s.lifeStage][2]}</Text>
      </Animated.View>
      <Bottom><Cta label={s.onboarded ? 'Save' : 'Continue'} arrow={!s.onboarded} onPress={() => (s.onboarded ? goBack('/profile') : router.push('/setup'))} /></Bottom>
    </Screen>
  );
}

function Radio({ on }: { on: boolean }) {
  const t = useTheme();
  const pop = usePop(on, 1);
  return (
    <View style={[{ width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center', flexShrink: 0 }, on ? { backgroundColor: t.action } : { borderWidth: 1.5, borderColor: t.check }]}>
      {on && <Animated.View style={[{ width: 8, height: 8, borderRadius: 4, backgroundColor: t.accent }, pop]} />}
    </View>
  );
}

// ---- Setup (4/5) -------------------------------------------------------------
const PILL = 58, GAP = 8, DAYS_BACK = 90;

export function Setup() {
  const t = useTheme();
  const { s, dispatch } = useStore();
  const [sel, setSel] = useState<string | null>(s.cycle.periodStarts[s.cycle.periodStarts.length - 1] ?? null);
  const [len, setLen] = useState(s.cycle.settings.cycleLength);
  const [earlier, setEarlier] = useState(false);
  const ref = useRef<any>(null);
  const dates = Array.from({ length: DAYS_BACK }, (_, i) => addDays(s.today, i - DAYS_BACK + 1));
  useEffect(() => { setTimeout(() => ref.current?.scrollToEnd({ animated: false }), 0); }, []);
  const flip = () => {
    if (earlier) ref.current?.scrollToEnd({ animated: true });
    else ref.current?.scrollTo({ x: (DAYS_BACK - 14) * (PILL + GAP), animated: true });
    setEarlier(!earlier);
  };
  const sp = sel ? parts(sel) : null;
  const next = () => {
    dispatch({ type: 'setCycle', lastStart: sel, cycleLength: len });
    router.push('/privacy');
  };
  return (
    <Screen>
      <Steps step={4} back="/body" />
      <Rise delay={50} style={{ paddingTop: 26, paddingHorizontal: 24 }}>
        <Text accessibilityRole="header" style={[H1(38), { color: t.ink }]}>When did your last <Text style={{ fontFamily: F.serifItalic }}>period</Text> start?</Text>
      </Rise>
      <Rise delay={100} style={{ marginTop: 18 }}>
        <ScrollView ref={ref} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: GAP }}
          onScroll={(e) => { const max = e.nativeEvent.contentSize.width - e.nativeEvent.layoutMeasurement.width; setEarlier(e.nativeEvent.contentOffset.x < max - 200); }} scrollEventThrottle={64}>
          {dates.map((d) => {
            const p = parts(d), on = d === sel;
            const label = `${WEEKDAYS[p.wd].slice(0, 3)} ${p.d} ${MONTHS[p.m].slice(0, 3)}`;
            return (
              <Tap key={d} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: on }} onPress={() => setSel(d)}
                style={[st.datePill, on ? { backgroundColor: t.phase.period } : { backgroundColor: t.card, borderWidth: 1, borderColor: t.line }]}>
                <Text style={{ fontSize: 12, fontFamily: F[700], opacity: 0.75, color: on ? '#FFFFFF' : t.ink }}>{WEEKDAYS[p.wd].slice(0, 3)}</Text>
                <Text style={{ fontSize: 18, fontFamily: F[800], color: on ? '#FFFFFF' : t.ink }}>{p.d}</Text>
                <Text style={{ fontSize: 11, fontFamily: F[700], opacity: 0.75, color: on ? '#FFFFFF' : t.ink }}>{MONTHS[p.m].slice(0, 3)}</Text>
              </Tap>
            );
          })}
        </ScrollView>
      </Rise>
      <Rise delay={150} style={{ paddingTop: 10, paddingHorizontal: 24, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={{ fontSize: 13, fontFamily: F[600], color: t.muted }}>
          Selected: <Text style={{ color: t.ink, fontFamily: F[800] }}>{sp ? `${WEEKDAYS[sp.wd].slice(0, 3)}, ${sp.d} ${MONTHS[sp.m].slice(0, 3)}` : 'not yet'}</Text>
        </Text>
        <Tap accessibilityRole="button" onPress={flip} style={{ minHeight: 44, justifyContent: 'center' }}>
          <Text style={{ fontSize: 13, fontFamily: F[800], color: t.ink, textDecorationLine: 'underline' }}>{earlier ? 'Recent dates' : 'Earlier dates'}</Text>
        </Tap>
      </Rise>
      <Rise delay={200} style={[st.lenCard, { backgroundColor: t.card, borderColor: t.line }]}>
        <Text style={[LABEL, { color: t.muted }]}>Usual cycle length</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Tap accessibilityRole="button" accessibilityLabel="Fewer days" onPress={() => setLen(Math.max(MIN_CYCLE, len - 1))} style={[st.step, { borderColor: t.line, backgroundColor: t.bg }]}>
            <PathIcon d={EXTRA.minus} color={t.ink} />
          </Tap>
          <Text style={{ fontFamily: F.serif, fontSize: 48, lineHeight: 48, color: t.ink }} accessibilityLiveRegion="polite">
            {len} <Text style={{ fontFamily: F.serifItalic, fontSize: 28, lineHeight: 28 }}>days</Text>
          </Text>
          <Tap accessibilityRole="button" accessibilityLabel="More days" onPress={() => setLen(Math.min(MAX_CYCLE, len + 1))} style={[st.step, { borderColor: t.line, backgroundColor: t.bg }]}>
            <Icon name="plus" color={t.ink} />
          </Tap>
        </View>
        <Text style={{ fontSize: 13, fontFamily: F[600], color: t.muted, lineHeight: 18.2 }}>Not sure? Keep 28. We learn your real rhythm as you log.</Text>
      </Rise>
      <Rise delay={250}>
        <Tap accessibilityRole="switch" accessibilityState={{ checked: s.irregular }} onPress={() => dispatch({ type: 'patch', patch: { irregular: !s.irregular } })} style={[st.toggleRow, { backgroundColor: t.tintLut, minHeight: 60 }]}>
          <Text style={{ fontSize: 15, fontFamily: F[700], color: t.onTintLut }}>My cycle is irregular</Text>
          <Switch on={s.irregular} trackOff={t.card} trackOn={t.action} knobOff={t.knobOff} knobOn={t.accent} />
        </Tap>
      </Rise>
      <Bottom><Cta label="Continue" onPress={next} /></Bottom>
    </Screen>
  );
}

// ---- Privacy (5/5) -----------------------------------------------------------
export function Privacy() {
  const t = useTheme();
  const { s, dispatch } = useStore();
  const rows: [string, string, string, string, string][] = [
    [EXTRA.lock, 'Kept on your phone', 'Nothing leaves it unless you allow it', t.tintLut, t.onTintLut],
    [EXTRA.eyeOff, 'Never sold, no ads', 'Not shared with anyone for money', t.tintPeriod, t.onTintPeriod],
    [EXTRA.trash, 'Delete it all, anytime', 'One tap in Profile. Gone for good.', t.tintOv, t.onTintOv],
  ];
  return (
    <Screen>
      <Steps step={5} back="/setup" />
      <Rise delay={50} style={{ alignItems: 'center', marginTop: 22 }}>
        <Float>
          <Svg width={150} height={120} viewBox="0 0 150 120" accessibilityLabel="Padlock made of soft circles">
            <Circle cx={45} cy={60} r={44} fill={t.tintLut} />
            <Circle cx={105} cy={60} r={44} fill={t.tintPeriod} opacity={0.9} />
            <Rect x={53} y={52} width={44} height={40} rx={12} fill={t.action} />
            <Path d="M62 52v-10a13 13 0 0 1 26 0v10" fill="none" stroke={t.action} strokeWidth={7} strokeLinecap="round" />
            <Circle cx={75} cy={70} r={5} fill={t.accent} />
          </Svg>
        </Float>
      </Rise>
      <Rise delay={100} style={{ paddingTop: 18, paddingHorizontal: 24, gap: 8 }}>
        <Text accessibilityRole="header" style={[H1(42), { color: t.ink }]}>Your data stays <Text style={{ fontFamily: F.serifItalic }}>yours.</Text></Text>
        <Text style={{ fontSize: 15, fontFamily: F[600], color: t.muted, lineHeight: 21.75 }}>Cycle data is personal. Here is our promise.</Text>
      </Rise>
      <Rise delay={150} style={[st.listCard, { backgroundColor: t.card, borderColor: t.line }]}>
        {rows.map(([d, a, b, bg, ink], i) => (
          <View key={a}>
            {i > 0 && <View style={{ height: 1, backgroundColor: t.line }} />}
            <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center', paddingVertical: 12 }}>
              <View style={[st.icon44, { backgroundColor: bg }]}><PathIcon d={d} color={ink} /></View>
              <View style={{ gap: 2, flex: 1 }}>
                <Text style={{ fontSize: 15, fontFamily: F[800], color: t.ink }}>{a}</Text>
                <Text style={{ fontSize: 13, fontFamily: F[600], color: t.muted }}>{b}</Text>
              </View>
            </View>
          </View>
        ))}
      </Rise>
      <Rise delay={200}>
        <Tap accessibilityRole="switch" accessibilityState={{ checked: s.backup }} onPress={() => dispatch({ type: 'patch', patch: { backup: !s.backup } })}
          style={[st.toggleRow, { minHeight: 64, backgroundColor: t.card, borderWidth: 1, borderColor: t.line }]}>
          <View style={{ gap: 2, flex: 1 }}>
            <Text style={{ fontSize: 15, fontFamily: F[800], color: t.ink }}>Encrypted backup</Text>
            <Text style={{ fontSize: 12, fontFamily: F[600], color: t.muted }}>Optional · keeps data if you lose your phone</Text>
          </View>
          <Switch on={s.backup} trackOff={t.line} trackOn={t.action} knobOff={t.dark ? t.muted : '#FFFFFF'} knobOn={t.accent} />
        </Tap>
      </Rise>
      <Bottom gap={4}>
        <Cta label="I agree, let’s start" arrow={false} onPress={() => router.push('/paywall')} />
        <LinkBtn label="Read the full privacy policy" height={44} underline onPress={() => router.push('/policy')} />
      </Bottom>
    </Screen>
  );
}

// ---- Policy --------------------------------------------------------------------
export function Policy() {
  const t = useTheme();
  const { top } = useTop();
  const items: [string, string][] = [
    ['What we collect', 'Your cycle dates, daily logs and notes. Only what you enter.'],
    ['Where it lives', 'On your phone. With backup on, an encrypted copy is stored so you can restore it.'],
    ['Who sees it', 'Only you. We never sell it or use it for ads.'],
    ['Your control', 'Export or delete everything anytime in Profile.'],
  ];
  return (
    <Screen>
      <Rise delay={0} style={{ paddingTop: top, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <BackBtn onPress={() => goBack('/privacy')} />
        <Text style={{ fontSize: 15, fontFamily: F[800], color: t.ink }}>Privacy policy</Text>
      </Rise>
      <Rise delay={50} style={{ paddingTop: 20, paddingHorizontal: 24, gap: 6 }}>
        <Text accessibilityRole="header" style={[H1(40), { color: t.ink }]}>Plain and <Text style={{ fontFamily: F.serifItalic }}>simple.</Text></Text>
        <Text style={{ alignSelf: 'flex-start', fontSize: 12, fontFamily: F[800], color: t.onTintPeriod, backgroundColor: t.tintPeriod, paddingVertical: 6, paddingHorizontal: 10, borderRadius: 12, overflow: 'hidden' }}>Draft · needs legal review</Text>
      </Rise>
      <Rise delay={100} style={[st.lenCard, { marginTop: 16, gap: 16, backgroundColor: t.card, borderColor: t.line }]}>
        {items.map(([a, b]) => (
          <View key={a} style={{ gap: 4 }}>
            <Text style={{ fontSize: 15, fontFamily: F[800], color: t.ink }}>{a}</Text>
            <Text style={{ fontSize: 14, fontFamily: F[500], color: t.muted, lineHeight: 21 }}>{b}</Text>
          </View>
        ))}
      </Rise>
    </Screen>
  );
}

// ---- Paywall -------------------------------------------------------------------
const PLANS: ['yearly' | 'monthly', string, string, string, boolean][] = [['yearly', 'Yearly', 'CHF 49.90', 'CHF 4.16 / month', true], ['monthly', 'Monthly', 'CHF 7.90', 'per month', false]];

export function Paywall() {
  const t = useTheme();
  const { dispatch } = useStore();
  const { top } = useTop();
  const finish = useFinish();
  const [plan, setPlan] = useState<'yearly' | 'monthly'>('yearly');
  const feats: [string, string, string, string][] = [
    ['M12 3s6 6 6 11a6 6 0 0 1-12 0c0-5 6-11 6-11z', 'Skin forecast + routines for every phase', t.tintPeriod, t.onTintPeriod],
    ['M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z', 'All spaces: workouts, food, habits, to-dos', t.tintFoll, t.onTintFoll],
    ['M12 3l2.2 5.3L20 9l-4.4 3.8L17 19l-5-3-5 3 1.4-6.2L4 9l5.8-.7z', 'Insights into your patterns', t.tintOv, t.onTintOv],
    ['M5 12l5 5 9-10', 'Always free: period tracking + predictions', t.tintLut, t.onTintLut],
  ];
  // Store billing (RevenueCat) plugs in here later; for now the choice is saved.
  const start = () => { dispatch({ type: 'patch', patch: { plan } }); finish(); };
  return (
    <Screen>
      <Rise delay={0} style={{ paddingTop: top, paddingHorizontal: 20, flexDirection: 'row', justifyContent: 'flex-end' }}>
        <BackBtn label="Not now" onPress={finish} />
      </Rise>
      <Rise delay={50} style={{ paddingHorizontal: 24, alignItems: 'center', gap: 10 }}>
        <Breathe>
          <Svg width={96} height={96} viewBox="0 0 96 96">
            <Circle cx={37} cy={37} r={25} fill={t.tintPeriod} /><Circle cx={59} cy={37} r={25} fill={t.tintFoll} opacity={0.9} />
            <Circle cx={59} cy={59} r={25} fill={t.tintOv} opacity={0.9} /><Circle cx={37} cy={59} r={25} fill={t.tintLut} opacity={0.9} />
            <Circle cx={48} cy={48} r={9} fill={t.action} />
          </Svg>
        </Breathe>
        <Text accessibilityRole="header" style={[H1(40, 1.02), { color: t.ink, textAlign: 'center' }]}>Glow with your <Text style={{ fontFamily: F.serifItalic }}>cycle</Text></Text>
      </Rise>
      <Rise delay={100} style={{ marginTop: 16, marginHorizontal: 24, gap: 10 }}>
        {feats.map(([d, label, bg, ink]) => (
          <View key={label} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}><PathIcon d={d} size={16} color={ink} /></View>
            <Text style={{ fontSize: 14, fontFamily: F[700], lineHeight: 18.2, color: t.ink, flexShrink: 1 }}>{label}</Text>
          </View>
        ))}
      </Rise>
      <Rise delay={150} style={{ marginTop: 18, marginHorizontal: 16, flexDirection: 'row', gap: 10 }}>
        {PLANS.map(([k, name, price, per, badge]) => <PlanCard key={k} on={plan === k} name={name} price={price} per={per} badge={badge} onPress={() => setPlan(k)} />)}
      </Rise>
      <Bottom gap={8} bottom={22} center>
        <View style={{ alignSelf: 'stretch' }}><Cta label="Start 7-day free trial" arrow={false} onPress={start} /></View>
        <Text style={{ fontSize: 12, fontFamily: F[600], color: t.muted }}>{plan === 'yearly' ? 'Then CHF 49.90 a year. Cancel anytime.' : 'Then CHF 7.90 a month. Cancel anytime.'}</Text>
        <View style={{ flexDirection: 'row', gap: 4 }}>
          {([['Restore', () => {}, false], ['Terms', () => router.push('/policy'), false], ['Not now', finish, true]] as const).map(([l, fn, u]) => (
            <Tap key={l} accessibilityRole="button" onPress={fn} style={{ minHeight: 44, paddingHorizontal: 10, justifyContent: 'center' }}>
              <Text style={{ fontSize: 13, fontFamily: F[800], color: t.ink, textDecorationLine: u ? 'underline' : 'none' }}>{l}</Text>
            </Tap>
          ))}
        </View>
      </Bottom>
    </Screen>
  );
}

function PlanCard({ on, name, price, per, badge, onPress }: { on: boolean; name: string; price: string; per: string; badge: boolean; onPress: () => void }) {
  const t = useTheme();
  const pop = usePop(!on, 0.97);
  return (
    <Tap accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={name} onPress={onPress}
      style={[st.plan, on ? { backgroundColor: t.card, borderWidth: 2, borderColor: t.ink } : { borderWidth: 1, borderColor: t.line }, pop]}>
      {badge && <Text style={[st.badge, { backgroundColor: t.badge, color: t.onBadge }]}>Save 47%</Text>}
      <Text style={{ fontSize: 13, fontFamily: F[800], color: t.ink }}>{name}</Text>
      <Text style={{ fontFamily: F.serif, fontSize: 28, lineHeight: 28, color: t.ink }}>{price}</Text>
      <Text style={{ fontSize: 12, fontFamily: F[700], color: t.muted }}>{per}</Text>
    </Tap>
  );
}

const st = StyleSheet.create({
  goal: { flexGrow: 1, flexBasis: 150, minHeight: 104, borderRadius: 24, padding: 14, justifyContent: 'flex-end', alignItems: 'flex-start', gap: 2 },
  goalDot: { position: 'absolute', top: 12, right: 12, width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  pill: { minHeight: 40, paddingHorizontal: 16, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  opt: { minHeight: 52, paddingVertical: 8, paddingLeft: 16, paddingRight: 14, borderRadius: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  datePill: { width: PILL, height: 84, borderRadius: 29, alignItems: 'center', justifyContent: 'center', gap: 2 },
  lenCard: { marginTop: 14, marginHorizontal: 16, borderWidth: 1, borderRadius: 28, padding: 18, gap: 12 },
  step: { width: 48, height: 48, borderRadius: 24, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  toggleRow: { gap: 12, marginTop: 12, marginHorizontal: 16, borderRadius: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16 },
  listCard: { marginTop: 14, marginHorizontal: 16, borderWidth: 1, borderRadius: 28, paddingVertical: 6, paddingHorizontal: 16 },
  icon44: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  plan: { flex: 1, minHeight: 106, borderRadius: 22, padding: 14, justifyContent: 'flex-end', gap: 4 },
  badge: { position: 'absolute', top: -10, left: 12, fontSize: 11, fontFamily: F[800], paddingVertical: 4, paddingHorizontal: 8, borderRadius: 8, overflow: 'hidden' },
});
