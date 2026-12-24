// Log today: matches prototype boards LogPeriod / LogPeriodDark. The one place
// to log: period, body, skin, mood and energy.
import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/ui/Text';
import Svg, { Circle, Path } from 'react-native-svg';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { F, useTheme } from '@/theme/theme';
import { emptyLog, useStore } from '@/state/store';
import { PeriodMode, applyPeriodLog, defaultMode, recentStart } from '@/lib/cycle';
import { shortDay } from '@/lib/dates';
import { getLang } from '@/i18n';
import { Icon, MoodFace } from '@/ui/Icon';
import { Breathe, Rise, Tap, usePop } from '@/ui/motion';

const FLOWS: [string, number, boolean][] = [['Spotting', 1, true], ['Light', 1, false], ['Medium', 2, false], ['Heavy', 3, false]];
const SYMPTOMS = ['Cramps', 'Headache', 'Bloating', 'Tired', 'Tender breasts', 'Cravings'];
const SKIN = ['Glowing', 'Oily', 'Dry', 'Breakout', 'Sensitive'];
const MOODS = ['Low', 'Meh', 'Okay', 'Good', 'Great'];
const LABEL = { fontSize: 12, fontFamily: F[800], letterSpacing: 0.96, textTransform: 'uppercase' } as const;

const DONE: Record<PeriodMode, [string, string]> = {
  0: ['Day 1 starts today.', 'Your predictions and tips just updated. Be gentle with yourself.'],
  1: ['Period ended.', 'Nice. Your cycle length and predictions just updated.'],
  2: ['Saved for today.', 'Your log helps us learn your rhythm.'],
};
/** The words after saving: always what really happened, also for past days. */
function doneText(mode: PeriodMode, isToday: boolean, ongoing: boolean, noStart: boolean): [string, string] {
  if (noStart) return ['Saved.', 'There is no period to end yet. Log its first day in the Calendar.'];
  if (mode === 2 || (mode === 0 && ongoing)) return [isToday ? DONE[2][0] : 'Saved.', DONE[2][1]];
  if (mode === 0 && !isToday) return ['Period start saved.', DONE[0][1]];
  return DONE[mode];
}

export default function LogPeriod() {
  const t = useTheme();
  const { s, dispatch } = useStore();
  const insets = useSafeAreaInsets();
  const { date: param } = useLocalSearchParams<{ date?: string }>();
  // Any past day can be logged; future dates fall back to today.
  const date = param && /^\d{4}-\d{2}-\d{2}$/.test(param) && param <= s.today ? param : s.today;
  const isToday = date === s.today;
  const when = isToday ? 'today' : shortDay(date).split(', ')[1];
  // German puts the verb last: "Heute eintragen".
  const title = getLang() === 'de' ? ['', isToday ? 'Heute' : when, ' eintragen'] : ['Log ', when, ''];
  const existing = s.logs[date] ?? emptyLog();
  const [mode, setMode] = useState<PeriodMode>(() => defaultMode(s.cycle, date));
  // While a logged period is running, the first choice is about today, not a new start.
  const near = recentStart(s.cycle, date);
  const ongoing = !!near && near !== date;
  // On later period days nothing is picked for her: a mood log must not invent a flow.
  const [flow, setFlow] = useState<number | undefined>(existing.flow ?? (ongoing ? undefined : 2));
  const modes = [ongoing ? 'On my period' : 'Period started', 'Period ended', 'No period'];
  const [sym, setSym] = useState<string[]>(existing.symptoms);
  const [skin, setSkin] = useState<string[]>(existing.skin);
  const [mood, setMood] = useState(existing.mood ?? -1);
  const [energy, setEnergy] = useState(existing.tracked.Energy);
  const [saved, setSaved] = useState<[string, string] | null>(null);
  const top = Math.max(54, insets.top + 10);
  const bottom = Math.max(30, insets.bottom + 10);
  const toggle = (list: string[], set: (v: string[]) => void, v: string) => set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  const save = () => {
    const noStart = mode === 1 && applyPeriodLog(s.cycle, date, 1) === s.cycle;
    dispatch({ type: 'savePeriod', date, mode, flow, symptoms: sym, skin });
    const picked = mood === -1 ? undefined : mood;
    if (picked !== existing.mood) dispatch({ type: 'mood', date, mood: picked }); // un-picking clears it
    if (energy !== existing.tracked.Energy) dispatch({ type: 'track', date, key: 'Energy' });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setSaved(doneText(mode, isToday, ongoing, noStart));
  };

  if (saved) {
    return (
      <View style={{ flex: 1, backgroundColor: t.bg }}>
        <View style={{ alignItems: 'center', paddingTop: 150, paddingHorizontal: 28, gap: 14 }}>
          <Rise delay={0}>
            <Breathe>
              <Svg width={170} height={170} viewBox="0 0 170 170" accessibilityLabel="Saved">
                <Circle cx={66} cy={66} r={44} fill={t.tintPeriod} />
                <Circle cx={104} cy={66} r={44} fill={t.tintFoll} opacity={0.9} />
                <Circle cx={104} cy={104} r={44} fill={t.tintOv} opacity={0.9} />
                <Circle cx={66} cy={104} r={44} fill={t.tintLut} opacity={0.9} />
                <Circle cx={85} cy={85} r={24} fill={t.action} />
                <Path d="M75 85l7 7 13-14" fill="none" stroke={t.plusOnAction} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
              </Svg>
            </Breathe>
          </Rise>
          <Rise delay={50}><Text style={{ fontFamily: F.serif, fontSize: 38, lineHeight: 39.9, color: t.ink, textAlign: 'center' }}>{saved[0]}</Text></Rise>
          <Rise delay={100}><Text style={{ fontSize: 15, fontFamily: F[600], color: t.muted, lineHeight: 21.75, textAlign: 'center' }}>{saved[1]}</Text></Rise>
        </View>
        <Tap accessibilityRole="link" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} style={[st.cta, { bottom, backgroundColor: t.action }]}>
          <Text style={{ fontSize: 16, fontFamily: F[800], color: t.onAction }}>{isToday ? 'Back to today' : 'Back'}</Text>
        </Tap>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
      <Rise delay={0} style={[st.top, { paddingTop: top }]}>
        <Tap accessibilityRole="button" accessibilityLabel="Close" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} style={[st.close, { backgroundColor: t.card, borderColor: t.line }]}>
          <Icon name="close" size={18} color={t.ink} width={2} />
        </Tap>
        <Text style={{ fontSize: 13, fontFamily: F[800], color: t.muted }}>{shortDay(date)}</Text>
        <View style={{ width: 44 }} />
      </Rise>
      <Rise delay={50} style={{ paddingTop: 16, paddingHorizontal: 24 }}>
        <Text accessibilityRole="header" style={{ fontFamily: F.serif, fontSize: 36, lineHeight: 37.8, color: t.ink }}>{title[0]}<Text style={{ fontFamily: F.serifItalic }}>{title[1]}</Text>{title[2]}</Text>
      </Rise>
      <Rise delay={100} style={[st.seg, { backgroundColor: t.card, borderColor: t.line }]}>
        {modes.map((label, k) => {
          const on = mode === k;
          return (
            <Tap key={label} accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={() => setMode(k as PeriodMode)} style={[st.segBtn, { backgroundColor: on ? (k === 2 ? t.action : t.periodStrong) : 'transparent' }]}>
              <Text style={{ fontSize: 13, fontFamily: F[800], color: on ? (k === 2 ? t.onAction : t.onPeriodStrong) : t.ink }}>{label}</Text>
            </Tap>
          );
        })}
      </Rise>
      {mode === 0 && (
        <Rise delay={150} style={st.section}>
          <Text style={[LABEL, { color: t.muted }]}>Flow</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {FLOWS.map(([label, n, faint], k) => (
              <FlowTile key={label} label={label} drops={n} faint={faint} on={flow === k} onPress={() => setFlow(flow === k && ongoing ? undefined : k)} />
            ))}
          </View>
        </Rise>
      )}
      <Rise delay={200} style={st.section}>
        <Text style={[LABEL, { color: t.muted }]}>Body</Text>
        <View style={st.wrap}>
          {SYMPTOMS.map((c) => <Chip key={c} label={c} on={sym.includes(c)} tint={t.tintLut} ink={t.onTintLut} onPress={() => toggle(sym, setSym, c)} />)}
        </View>
      </Rise>
      <Rise delay={250} style={st.section}>
        <Text style={[LABEL, { color: t.muted }]}>{isToday ? 'Skin today' : 'Skin'}</Text>
        <View style={st.wrap}>
          {SKIN.map((c) => <Chip key={c} label={c} on={skin.includes(c)} tint={t.tintPeriod} ink={t.onTintPeriod} onPress={() => toggle(skin, setSkin, c)} />)}
        </View>
      </Rise>
      {s.spaces.mood && (
        <Rise delay={300} style={st.section}>
          <Text style={[LABEL, { color: t.muted }]}>Mood &amp; energy</Text>
          <View style={{ flexDirection: 'row', gap: 8 }} accessibilityRole="radiogroup" accessibilityLabel="How do you feel?">
            {MOODS.map((name, i) => {
              const on = mood === i;
              return (
                <Tap key={name} accessibilityRole="radio" accessibilityLabel={name} aria-checked={on} accessibilityState={{ checked: on }} onPress={() => setMood(on ? -1 : i)}
                  style={[st.face, on ? { backgroundColor: t.moodTints[i], borderColor: t.moodTints[i] } : { backgroundColor: t.card, borderColor: t.line }]}>
                  <MoodFace k={i} color={t.ink} size={24} />
                </Tap>
              );
            })}
          </View>
          <View style={{ flexDirection: 'row' }}>
            <Tap accessibilityRole="button" accessibilityState={{ selected: energy }} onPress={() => setEnergy(!energy)}
              style={[st.energy, energy ? { backgroundColor: t.tintOv, borderColor: t.tintOv } : { backgroundColor: t.card, borderColor: t.line }]}>
              <Icon name="energy" size={16} color={energy ? t.onTintOv : t.ink} />
              <Text style={{ fontSize: 13, fontFamily: F[800], color: energy ? t.onTintOv : t.ink }}>High energy</Text>
            </Tap>
          </View>
        </Rise>
      )}
      </ScrollView>
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: bottom + 68, backgroundColor: t.bg }} />
      <Tap accessibilityRole="button" onPress={save} style={[st.cta, { bottom, backgroundColor: t.action }]}>
        <Text style={{ fontSize: 16, fontFamily: F[800], color: t.onAction }}>Save</Text>
      </Tap>
    </View>
  );
}

function FlowTile({ label, drops, faint, on, onPress }: { label: string; drops: number; faint: boolean; on: boolean; onPress: () => void }) {
  const t = useTheme();
  const pop = usePop(on, 1.04);
  const fill = on ? t.onFlowOn : faint ? t.dropLight : t.dropStrong;
  return (
    <Tap accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: on }} onPress={onPress} style={{ flex: 1, minHeight: 64 }}>
      <Animated.View style={[st.flow, on ? { backgroundColor: t.flowOn } : { backgroundColor: t.card, borderWidth: 1, borderColor: t.line }, pop]}>
        <View style={{ flexDirection: 'row', gap: 1 }}>
          {Array.from({ length: drops }, (_, i) => (
            <Svg key={i} width={12} height={14} viewBox="0 0 24 28"><Path d="M12 2s9 10 9 16a9 9 0 0 1-18 0c0-6 9-16 9-16z" fill={fill} /></Svg>
          ))}
        </View>
        <Text style={{ fontSize: 12, fontFamily: F[800], color: on ? t.onFlowOn : t.ink }}>{label}</Text>
      </Animated.View>
    </Tap>
  );
}

function Chip({ label, on, tint, ink, onPress }: { label: string; on: boolean; tint: string; ink: string; onPress: () => void }) {
  const t = useTheme();
  return (
    <Tap accessibilityRole="button" accessibilityState={{ selected: on }} onPress={onPress} style={[st.chip, on ? { backgroundColor: tint } : { backgroundColor: t.card, borderWidth: 1, borderColor: t.line }]}>
      <Text style={{ fontSize: 13, fontFamily: F[800], color: on ? ink : t.ink }}>{label}</Text>
    </Tap>
  );
}

const st = StyleSheet.create({
  top: { paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  close: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  seg: { marginTop: 14, marginHorizontal: 16, borderWidth: 1, borderRadius: 22, padding: 4, flexDirection: 'row', gap: 4 },
  segBtn: { flex: 1, minHeight: 44, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  section: { paddingTop: 16, paddingHorizontal: 24, gap: 8 },
  flow: { flex: 1, borderRadius: 18, alignItems: 'center', justifyContent: 'center', gap: 6 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  face: { flex: 1, minHeight: 48, borderRadius: 16, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  energy: { minHeight: 40, paddingLeft: 12, paddingRight: 14, borderRadius: 20, borderWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 6 },
  chip: { minHeight: 40, paddingHorizontal: 14, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  cta: { position: 'absolute', left: 20, right: 20, minHeight: 58, borderRadius: 29, alignItems: 'center', justifyContent: 'center' },
});
