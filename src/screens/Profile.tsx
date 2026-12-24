// Profile (+ delete sheet), Reminders, Export: match boards Profile, ProfileDelete,
// Reminders, Export (+ Dark).
import React, { useEffect, useRef, useState } from 'react';
import { AppState, Linking, Modal, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Text, TextInput } from '@/ui/Text';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { router } from 'expo-router';
import Animated, { Easing, FadeIn, SlideInDown, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { F, useTheme } from '@/theme/theme';
import { useStore } from '@/state/store';
import { MONTHS, parts } from '@/lib/dates';
import { COPY, okTime, onCount } from '@/lib/reminders';
import { buildCsv } from '@/lib/exportCsv';
import { askPermission, permissionGranted } from '@/lib/notify';
import { EXTRA, Icon, PathIcon } from '@/ui/Icon';
import { AvatarFace } from '@/ui/Avatar';
import { LIFE } from './Onboarding';
import { getLang } from '@/i18n';
import { Label, Seg, Sheet, Stepper as SheetStepper } from '@/ui/Sheet';
import { Breathe, Float, Rise, Tap } from '@/ui/motion';
import { Bottom, Cta, LinkBtn, Page, Switch, goBack, useTop } from '@/ui/Onboard';
import { averageCycleLength } from '@/lib/cycle';

const LANG_LABEL = { auto: 'Auto', en: 'English', de: 'Deutsch' } as const;
const LANG_SUB = { auto: 'Same as your phone', en: 'English', de: 'Deutsch' } as const;

const LABEL = { fontSize: 12, fontFamily: F[800], letterSpacing: 0.96, textTransform: 'uppercase' } as const;

function Header({ title, back = '/', label = 'Back to today' }: { title: string; back?: '/' | '/profile'; label?: string }) {
  const t = useTheme();
  const { top } = useTop();
  return (
    <Rise delay={0} style={{ paddingTop: top, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
      <Tap accessibilityRole="button" accessibilityLabel={label} onPress={() => goBack(back)} style={[st.round, { backgroundColor: t.card, borderColor: t.line }]}>
        <Icon name="chevL" size={18} color={t.ink} width={2} />
      </Tap>
      <Text accessibilityRole="header" style={{ fontSize: 15, fontFamily: F[800], color: t.ink }}>{title}</Text>
    </Rise>
  );
}

function Row({ label, value, last, onPress, danger, right }: { label: string; value?: string; last?: boolean; onPress?: () => void; danger?: boolean; right?: React.ReactNode }) {
  const t = useTheme();
  return (
    <Tap accessibilityRole="button" accessibilityLabel={value ? `${label}, ${value}` : label} onPress={onPress}
      style={[st.row, !last && { borderBottomWidth: 1, borderBottomColor: t.line }]}>
      <Text style={{ fontSize: 15, fontFamily: F[700], color: danger ? t.danger : t.ink }}>{label}</Text>
      {right ?? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          {!!value && <Text style={{ fontSize: 14, fontFamily: F[700], color: t.muted }}>{value}</Text>}
          <Icon name="chevR" size={16} color={t.muted} width={2} />
        </View>
      )}
    </Tap>
  );
}

function Group({ title, children, pad = true }: { title: string; children: React.ReactNode; pad?: boolean }) {
  const t = useTheme();
  return (
    <View style={{ marginTop: 12, marginHorizontal: 16, gap: 6 }}>
      <Text style={[LABEL, { paddingLeft: 8, color: t.muted }]}>{title}</Text>
      <View style={[{ backgroundColor: t.card, borderWidth: 1, borderColor: t.line, borderRadius: 24 }, pad ? { paddingHorizontal: 16 } : { padding: 6 }]}>{children}</View>
    </View>
  );
}

function Stepper({ value, unit, min, max, onChange }: { value: number; unit: string; min: number; max: number; onChange: (v: number) => void }) {
  const t = useTheme();
  const b = (d: string, v: number, label: string) => (
    <Tap accessibilityRole="button" accessibilityLabel={label} onPress={() => onChange(Math.min(max, Math.max(min, v)))} style={[st.mini, { borderColor: t.line, backgroundColor: t.bg }]}>
      <PathIcon d={d} size={16} color={t.ink} width={2} />
    </Tap>
  );
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      {b(EXTRA.minus, value - 1, 'Less')}
      <Text style={{ fontSize: 14, fontFamily: F[800], color: t.ink, minWidth: 56, textAlign: 'center' }}>{value} {unit}</Text>
      {b('M12 5v14M5 12h14', value + 1, 'More')}
    </View>
  );
}

export function Profile() {
  const t = useTheme();
  const { s, dispatch } = useStore();
  const [edit, setEdit] = useState<'cycle' | 'period' | null>(null);
  const [del, setDel] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const first = [...s.cycle.periodStarts].sort()[0];
  const since = first ? `Tracking since ${MONTHS[parts(first).m].slice(0, 3)} ${parts(first).y}` : 'Just getting started';
  const spacesOn = 1 + (Object.keys(s.spaces) as (keyof typeof s.spaces)[]).filter((k) => k !== 'ins' && s.spaces[k]).length;
  const { cycleLength, periodLength } = s.cycle.settings;
  // With real cycles logged, predictions use her own average: show that number,
  // and explain it instead of offering a setting that would change nothing.
  const learned = averageCycleLength(s.cycle.periodStarts, 0);
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
        <Header title="Profile" />
        <Rise delay={50} style={[st.hero, { backgroundColor: t.tintLut }]}>
          <View style={[st.ava, { backgroundColor: t.panel }]}><AvatarFace look={s.avatar} width={64} height={64} viewBox="14 2 132 132" /></View>
          <View style={{ gap: 2, flex: 1 }}>
            <TextInput value={s.name} onChangeText={(name) => dispatch({ type: 'patch', patch: { name } })} placeholder="Add your name" placeholderTextColor={t.onTintLut}
              accessibilityLabel="Your name" maxLength={30} style={{ fontFamily: F.serifItalic, fontSize: 30, lineHeight: 30, height: 30, color: t.onTintLut, padding: 0 }} />
            <Text style={{ fontSize: 13, fontFamily: F[700], color: t.onTintLut }}>{since}</Text>
          </View>
        </Rise>
        <Rise delay={100}>
          <Group title="Cycle">
            <Row label="Cycle length" onPress={() => setEdit(edit === 'cycle' ? null : 'cycle')}
              value={`${learned || cycleLength} days`} right={edit === 'cycle' ? (learned ? <Text style={{ flexShrink: 1, textAlign: 'right', fontSize: 13, fontFamily: F[700], color: t.muted }}>{`${learned} days · learned from your logs`}</Text> : <Stepper value={cycleLength} unit="days" min={15} max={60} onChange={(v) => dispatch({ type: 'settings', cycleLength: v })} />) : undefined} />
            <Row label="Period length" onPress={() => setEdit(edit === 'period' ? null : 'period')}
              value={`${periodLength} days`} right={edit === 'period' ? <Stepper value={periodLength} unit="days" min={1} max={10} onChange={(v) => dispatch({ type: 'settings', periodLength: v })} /> : undefined} />
            <Row label="Irregular cycle" value={s.irregular ? 'On' : 'Off'} onPress={() => dispatch({ type: 'patch', patch: { irregular: !s.irregular } })} />
            <Row label="Life stage" value={LIFE[s.lifeStage][0]} last onPress={() => router.push('/body')} />
          </Group>
        </Rise>
        <Rise delay={150}>
          <Group title="App">
            <Row label="Spaces" value={`${spacesOn} on`} onPress={() => router.push('/spaces')} />
            <Row label="Reminders" value={`${onCount(s.reminders)} on`} onPress={() => router.push('/reminders')} />
            <Row label="Face map" value="Avatar" last onPress={() => router.push('/avatar-edit')} />
          </Group>
        </Rise>
        <Rise delay={200}>
          <Group title="Appearance" pad={false}>
            <View style={{ flexDirection: 'row', gap: 4 }} accessibilityRole="radiogroup">
              {(['light', 'dark', 'auto'] as const).map((k) => {
                const on = s.themeName === k;
                return (
                  <Tap key={k} accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={() => dispatch({ type: 'theme', themeName: k })}
                    style={[st.seg, on && { backgroundColor: t.action }]}>
                    <Text style={{ fontSize: 14, fontFamily: F[800], color: on ? t.onAction : t.ink }}>{(getLang() === 'de' ? { light: 'Hell', dark: 'Dunkel', auto: 'Auto' } : { light: 'Light', dark: 'Dark', auto: 'Auto' })[k]}</Text>
                  </Tap>
                );
              })}
            </View>
          </Group>
        </Rise>
        <Rise delay={250}>
          <Group title="Language">
            <Row label="Language" value={LANG_LABEL[s.lang]} last
              onPress={() => setLangOpen(true)} />
          </Group>
        </Rise>
        <Rise delay={275}>
          <Group title="Privacy & data">
            <Row label="Export my data" onPress={() => router.push('/export')} />
            <Row label="Delete all my data" danger last onPress={() => setDel(true)} />
          </Group>
        </Rise>
      </ScrollView>
      {del && <DeleteSheet onClose={() => setDel(false)} />}
      {langOpen && <LangSheet onClose={() => setLangOpen(false)} />}
    </View>
  );
}

/** Pick a language from a list (not by cycling through taps). */
function LangSheet({ onClose }: { onClose: () => void }) {
  const t = useTheme();
  const { s, dispatch } = useStore();
  return (
    <Sheet a="Your " b="language" onClose={onClose}>
      <View accessibilityRole="radiogroup" style={{ gap: 8 }}>
        {(['auto', 'en', 'de'] as const).map((k) => {
          const on = s.lang === k;
          return (
            <Tap key={k} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={LANG_LABEL[k]}
              onPress={() => { dispatch({ type: 'patch', patch: { lang: k } }); onClose(); }}
              style={[st.rem, { backgroundColor: t.card, borderColor: on ? t.ink : t.line, borderWidth: on ? 1.5 : 1 }]}>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={{ fontSize: 15, fontFamily: F[800], color: t.ink }}>{LANG_LABEL[k]}</Text>
                {k === 'auto' && <Text style={{ fontSize: 13, fontFamily: F[600], color: t.muted }}>{LANG_SUB[k]}</Text>}
              </View>
              <View style={{ width: 24, height: 24, borderRadius: 12, borderWidth: on ? 0 : 1.5, borderColor: t.check, backgroundColor: on ? t.action : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                {on && <Icon name="check" size={14} color={t.onAction} width={3} />}
              </View>
            </Tap>
          );
        })}
      </View>
    </Sheet>
  );
}

/** Reminder time: hour − / + and quarter-hour minutes. */
function TimeSheet({ title, value, onSave, onClose }: { title: string; value: string; onSave: (v: string) => void; onClose: () => void }) {
  const [h0, m0] = value.split(':').map(Number);
  const [h, setH] = useState(h0);
  const [m, setM] = useState(String(Math.round(m0 / 15) * 15 % 60).padStart(2, '0'));
  const hh = String(h).padStart(2, '0');
  return (
    <Sheet a="Reminder " b="time" onClose={onClose}>
      <Text style={{ fontSize: 15, fontFamily: F[700], marginTop: -6 }}>{title}</Text>
      <SheetStepper label="Hour" value={h} text={hh} min={0} max={23} onChange={setH} />
      <Label>Minutes</Label>
      <Seg value={m} onChange={setM} options={[['00', ':00'], ['15', ':15'], ['30', ':30'], ['45', ':45']]} />
      <Cta label={`Save · ${hh}:${m}`} arrow={false} onPress={() => { onSave(`${hh}:${m}`); onClose(); }} />
    </Sheet>
  );
}

function DeleteSheet({ onClose }: { onClose: () => void }) {
  const t = useTheme();
  const { wipe } = useStore();
  const [done, setDone] = useState(false);
  const fill = useSharedValue(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const a = useAnimatedStyle(() => ({ transform: [{ scaleX: fill.value }] }));
  const start = () => {
    if (timer.current || done) return;
    fill.value = withTiming(1, { duration: 1600, easing: Easing.linear });
    timer.current = setTimeout(async () => { await wipe(); setDone(true); }, 1600);
  };
  const stop = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    if (!done) fill.value = withTiming(0, { duration: 350 });
  };
  return (
    // A Modal, so Android's back button closes the sheet instead of leaving Profile.
    <Modal transparent visible animationType="none" onRequestClose={() => (done ? router.replace('/welcome') : onClose())} statusBarTranslucent>
      <Animated.View entering={FadeIn.duration(350)} style={[StyleSheet.absoluteFill, { backgroundColor: t.scrim }]}>
        {!done && <Tap accessibilityLabel="Close" onPress={onClose} style={{ flex: 1 }} />}
      </Animated.View>
      <Animated.View entering={SlideInDown.duration(550)} accessibilityRole="none" accessibilityLabel="Delete all data" style={[st.sheet, { backgroundColor: t.bg }]}>
        <View style={{ width: 40, height: 5, borderRadius: 3, backgroundColor: t.line }} />
        {!done ? (
          <>
            <View style={{ marginTop: 8, width: 64, height: 64, borderRadius: 32, backgroundColor: t.tintPeriod, alignItems: 'center', justifyContent: 'center' }}>
              <PathIcon d={EXTRA.trash + 'M10 11v6M14 11v6'} size={26} color={t.onTintPeriod} />
            </View>
            <Text style={{ fontFamily: F.serif, fontSize: 36, lineHeight: 37.8, color: t.ink, textAlign: 'center' }}>Delete <Text style={{ fontFamily: F.serifItalic }}>everything?</Text></Text>
            <Text style={{ fontSize: 14, fontFamily: F[600], color: t.muted, lineHeight: 20.3, textAlign: 'center' }}>All cycles, logs, photos and notes will be erased from this phone. This can’t be undone.</Text>
            <Tap accessibilityRole="link" onPress={() => { onClose(); router.push('/export'); }} style={{ paddingVertical: 6 }}>
              <Text style={{ fontSize: 14, fontFamily: F[800], color: t.ink, textDecorationLine: 'underline' }}>Export my data first</Text>
            </Tap>
            <View accessibilityRole="button" accessibilityLabel="Press and hold to delete" onTouchStart={start} onTouchEnd={stop} onTouchCancel={stop}
              {...(Platform.OS === 'web' ? ({ onPointerDown: start, onPointerUp: stop, onPointerLeave: stop } as object) : {})}
              style={[st.hold, { backgroundColor: t.tintPeriod }]}>
              <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: t.phase.period, borderRadius: 29, transformOrigin: 'left' }, a]} />
              <Text style={{ fontSize: 16, fontFamily: F[800], color: t.onTintPeriod }}>Press and hold to delete</Text>
            </View>
            <Tap accessibilityRole="button" onPress={onClose} style={[st.keep, { backgroundColor: t.action }]}>
              <Text style={{ fontSize: 16, fontFamily: F[800], color: t.onAction }}>Keep my data</Text>
            </Tap>
          </>
        ) : (
          <>
            <Breathe>
              <Svg width={120} height={120} viewBox="0 0 120 120" accessibilityLabel="Data deleted">
                <Circle cx={60} cy={60} r={52} fill={t.tintLut} /><Circle cx={60} cy={60} r={26} fill={t.action} />
                <Path d="M49 60l8 8 15-16" fill="none" stroke={t.plusOnAction} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
              </Svg>
            </Breathe>
            <Text style={{ fontFamily: F.serif, fontSize: 36, lineHeight: 37.8, color: t.ink }}>All <Text style={{ fontFamily: F.serifItalic }}>cleared.</Text></Text>
            <Text style={{ fontSize: 14, fontFamily: F[600], color: t.muted, lineHeight: 20.3, textAlign: 'center' }}>Your data is gone from this phone. Thank you for trusting us.</Text>
            <View style={{ alignSelf: 'stretch' }}><Cta label="Start fresh" arrow={false} onPress={() => router.replace('/welcome')} /></View>
          </>
        )}
      </Animated.View>
    </Modal>
  );
}

// ---- Reminders -----------------------------------------------------------------
export function RemindersScreen() {
  const t = useTheme();
  const { s, dispatch } = useStore();
  const r = s.reminders;
  type TimeKey = 'periodTime' | 'fertileTime' | 'dailyTime' | 'workoutTime';
  const [timeFor, setTimeFor] = useState<[TimeKey, string] | null>(null);
  const times: Record<string, [TimeKey, string]> = {
    period: ['periodTime', okTime(r.periodTime, '09:00')], fertile: ['fertileTime', okTime(r.fertileTime, '09:00')],
    daily: ['dailyTime', okTime(r.dailyTime, '20:00')], workout: ['workoutTime', okTime(r.workoutTime, '08:00')],
  };
  const rows: [keyof typeof r, string, string, string, string][] = [
    ['period', 'Period coming', '2 days before', t.tintPeriod, 'M12 3s6 6 6 11a6 6 0 0 1-12 0c0-5 6-11 6-11z'],
    ['fertile', 'Fertile window', 'When it starts', t.tintOv, 'M12 3v3M12 18v3M3 12h3M18 12h3M6 6l2 2M16 16l2 2M6 18l2-2M16 8l2-2'],
    ['daily', 'Daily check-in', 'Every day', t.tintLut, 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2'],
    ['workout', 'Workout of the day', 'Every day', t.tintFoll, 'M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12'],
  ];
  const [blocked, setBlocked] = useState(false);
  useEffect(() => {
    const check = () => { permissionGranted().then((g) => setBlocked(!g)).catch(() => {}); };
    check();
    const sub = AppState.addEventListener('change', (st) => { if (st === 'active') check(); }); // back from the phone settings
    return () => sub.remove();
  }, []);
  const toggle = async (k: keyof typeof r) => {
    const on = !r[k];
    if (on && !(await askPermission())) { setBlocked(true); return; } // she said no in the phone settings
    if (on) setBlocked(false);
    dispatch({ type: 'patch', patch: { reminders: { ...r, [k]: on } } });
  };
  return (
    <Page>
      <Header title="Reminders" back="/profile" label="Back to profile" />
      <Rise delay={50} style={{ paddingTop: 20, paddingHorizontal: 24 }}>
        <Text style={{ fontFamily: F.serif, fontSize: 40, lineHeight: 42, color: t.ink }}>Gentle <Text style={{ fontFamily: F.serifItalic }}>nudges</Text>, never nagging.</Text>
      </Rise>
      {blocked && (
        <Tap accessibilityRole="button" onPress={() => Linking.openSettings().catch(() => {})}
          style={{ marginTop: 14, marginHorizontal: 16, padding: 14, borderRadius: 16, backgroundColor: t.card, borderWidth: 1, borderColor: t.panelLine, gap: 2 }}>
          <Text style={{ fontSize: 14, fontFamily: F[800], color: t.ink }}>Notifications are off for Bloom</Text>
          <Text style={{ fontSize: 13, fontFamily: F[600], color: t.muted }}>Reminders can’t arrive. Tap to open phone settings.</Text>
        </Tap>
      )}
      <Rise delay={100} style={[st.preview, { backgroundColor: t.action }]}>
        <Svg width={34} height={34} viewBox="0 0 34 34" style={{ flexShrink: 0 }}>
          <Circle cx={12} cy={12} r={9} fill={t.accent} /><Circle cx={22} cy={12} r={9} fill={t.phase.follicular} opacity={0.85} />
          <Circle cx={22} cy={22} r={9} fill={t.phase.ovulation} opacity={0.85} /><Circle cx={12} cy={22} r={9} fill={t.phase.luteal} opacity={0.85} />
        </Svg>
        <View style={{ gap: 3, flex: 1 }}>
          <Text style={{ fontSize: 12, fontFamily: F[700], opacity: 0.8, color: t.onAction }}>Preview · now</Text>
          <Text style={{ fontSize: 14, fontFamily: F[700], lineHeight: 19.6, color: t.onAction }}>{COPY.period}</Text>
        </View>
      </Rise>
      <Rise delay={150} style={{ marginTop: 14, marginHorizontal: 16, gap: 10 }}>
        {rows.map(([k, a, b, bg, d]) => (
          <View key={k} style={[st.rem, { backgroundColor: t.card, borderColor: t.line }]}>
            <View style={[st.icon44, { backgroundColor: bg }]}><PathIcon d={d} color={t.ink} /></View>
            <View style={{ gap: 6, flexGrow: 1, flexShrink: 1, alignItems: 'flex-start' }}>
              <View style={{ gap: 2 }}>
                <Text style={{ fontSize: 15, fontFamily: F[800], color: t.ink }}>{a}</Text>
                <Text style={{ fontSize: 13, fontFamily: F[600], color: t.muted }}>{b}</Text>
              </View>
              <Tap accessibilityRole="button" accessibilityLabel={`${a} time, ${times[k][1]}`} onPress={() => setTimeFor(times[k])} hitSlop={6}
                style={[st.time, { backgroundColor: t.bg, borderColor: t.line }]}>
                <PathIcon d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2" size={14} color={t.ink} width={2} />
                <Text style={{ fontSize: 13, fontFamily: F[800], color: t.ink }}>{times[k][1]}</Text>
              </Tap>
            </View>
            <Tap accessibilityRole="switch" accessibilityLabel={a} accessibilityState={{ checked: !!r[k] }} onPress={() => toggle(k)} style={{ width: 52, height: 44, alignItems: 'center', justifyContent: 'center' }}>
              <Switch on={!!r[k]} trackOff={t.line} trackOn={t.action} knobOff={t.dark ? t.muted : '#FFFFFF'} knobOn={t.accent} />
            </Tap>
          </View>
        ))}
      </Rise>
      {timeFor && <TimeSheet title={rows.find(([k]) => times[k][0] === timeFor[0])![1]} value={timeFor[1]} onClose={() => setTimeFor(null)}
        onSave={(v) => dispatch({ type: 'patch', patch: { reminders: { ...r, [timeFor[0]]: v } } })} />}
    </Page>
  );
}

// ---- Export --------------------------------------------------------------------
export function ExportScreen() {
  const t = useTheme();
  const { s } = useStore();
  const [saved, setSaved] = useState(false);
  const share = async () => {
    const csv = buildCsv(s);
    try {
      if (Platform.OS === 'web') {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
        a.download = 'my-cycle-data.csv';
        a.click();
      } else {
        const { File, Paths } = require('expo-file-system');
        const Sharing = require('expo-sharing');
        const f = new File(Paths.cache, 'my-cycle-data.csv');
        if (f.exists) f.delete();
        f.create();
        f.write(csv);
        await Sharing.shareAsync(f.uri, { mimeType: 'text/csv', dialogTitle: 'Your cycle data' });
      }
      setSaved(true);
    } catch {}
  };
  return (
    <Page>
      <Header title="Export my data" back="/profile" label="Back to profile" />
      <Rise delay={50} style={{ alignItems: 'center', marginTop: 30 }}>
        <Float>
          <Svg width={150} height={120} viewBox="0 0 150 120" accessibilityLabel="A file made of soft circles">
            <Circle cx={45} cy={60} r={44} fill={t.tintOv} /><Circle cx={105} cy={60} r={44} fill={t.tintLut} opacity={0.9} />
            <Rect x={52} y={28} width={46} height={62} rx={10} fill={t.card} stroke={t.ink} strokeWidth={3} />
            <Path d="M62 52h26M62 62h26M62 72h16" stroke={t.ink} strokeWidth={3} strokeLinecap="round" />
          </Svg>
        </Float>
      </Rise>
      <Rise delay={100} style={{ paddingTop: 22, paddingHorizontal: 24, gap: 8 }}>
        <Text style={{ fontFamily: F.serif, fontSize: 42, lineHeight: 44.1, color: t.ink }}>Your data is <Text style={{ fontFamily: F.serifItalic }}>ready.</Text></Text>
        <Text style={{ fontSize: 15, fontFamily: F[600], color: t.muted, lineHeight: 21.75 }}>Every cycle, log and note in one file. Save it or send it to yourself.</Text>
      </Rise>
      <Rise delay={150} style={[st.rem, { marginTop: 18, marginHorizontal: 16, backgroundColor: t.card, borderColor: t.line }]}>
        <View style={[st.icon44, { borderRadius: 14, backgroundColor: t.tintLut }]}><PathIcon d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5" color={t.ink} /></View>
        <View style={{ gap: 2, flexGrow: 1 }}>
          <Text style={{ fontSize: 15, fontFamily: F[800], color: t.ink }}>my-cycle-data.csv</Text>
          <Text style={{ fontSize: 13, fontFamily: F[600], color: t.muted }}>Created today</Text>
        </View>
      </Rise>
      <Bottom>
        <Tap accessibilityRole="button" onPress={share} style={[st.cta, { backgroundColor: t.action }]}>
          <PathIcon d="M12 3v12M7 8l5-5 5 5M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" size={18} color={t.plusOnAction} width={2.2} />
          <Text style={{ fontSize: 16, fontFamily: F[800], color: t.onAction }}>{saved ? 'Saved' : 'Save or share'}</Text>
        </Tap>
        <LinkBtn label="Done" onPress={() => goBack('/profile')} />
      </Bottom>
    </Page>
  );
}

const st = StyleSheet.create({
  round: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  hero: { marginTop: 16, marginHorizontal: 16, borderRadius: 28, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 14 },
  ava: { width: 64, height: 64, borderRadius: 32, overflow: 'hidden', alignItems: 'center', justifyContent: 'flex-end' },
  row: { minHeight: 50, gap: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  mini: { width: 32, height: 32, borderRadius: 16, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  seg: { flex: 1, minHeight: 44, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, borderTopLeftRadius: 36, borderTopRightRadius: 36, paddingTop: 12, paddingHorizontal: 24, paddingBottom: 34, alignItems: 'center', gap: 14 },
  hold: { alignSelf: 'stretch', minHeight: 58, borderRadius: 29, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  keep: { alignSelf: 'stretch', minHeight: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  preview: { marginTop: 16, marginHorizontal: 16, borderRadius: 24, paddingVertical: 14, paddingHorizontal: 16, flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  time: { minHeight: 32, paddingHorizontal: 10, borderRadius: 16, borderWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 5 },
  rem: { borderWidth: 1, borderRadius: 24, paddingVertical: 14, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 14 },
  icon44: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  cta: { minHeight: 58, borderRadius: 29, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
});
