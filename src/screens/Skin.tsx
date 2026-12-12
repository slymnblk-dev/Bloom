// Skin pillar: matches boards Skin, SkinDiary, SkinPattern, Shelf, AvatarEdit (+ Dark).
import React, { useState } from 'react';
import { Image, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Text, TextInput } from '@/ui/Text';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, SlideInDown } from 'react-native-reanimated';
import { F, useTheme } from '@/theme/theme';
import { AvatarLook, useStore } from '@/state/store';
import { cycleInfo, phaseForDay } from '@/lib/cycle';
import { MONTHS, WEEKDAYS, parts } from '@/lib/dates';
import { PHASES, PHASE_SHORT, SKIN_HUB } from '@/lib/content';
import { NOTES, Product, RATES, SkinEntry, TIP_LABEL, TipKey, ZONES, shelfFilter, skinPattern, whenLabel } from '@/lib/skin';
import { Icon, PathIcon } from '@/ui/Icon';
import { AvatarFace } from '@/ui/Avatar';
import { BarSeg, Rise, Tap, usePop } from '@/ui/motion';
import { Bottom, Cta, LinkBtn, Page, Switch, goBack, useTop } from '@/ui/Onboard';
import { AvatarPicker } from './Onboarding';

const LABEL = { fontSize: 12, fontFamily: F[800], letterSpacing: 0.96, textTransform: 'uppercase' } as const;
const P = {
  camera: 'M4 8h3l2-3h6l2 3h3v11H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  spark: 'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6',
  bottle: 'M10 2h4v3l2 3v13H8V8l2-3zM8 12h8',
  drop: 'M12 3s6 6 6 11a6 6 0 0 1-12 0c0-5 6-11 6-11z',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  lock: 'M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z',
  scan: 'M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M7 12h10',
};
const dayLabel = (d: string) => { const p = parts(d); return `${WEEKDAYS[p.wd].slice(0, 3)}, ${p.d} ${MONTHS[p.m].slice(0, 3)}`; };

function Header({ title, label = 'Back', back = '/skin' }: { title: string; label?: string; back?: any }) {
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

function Title({ a, b, sub, size = 36 }: { a: string; b: string; sub: string; size?: number }) {
  const t = useTheme();
  return (
    <Rise delay={50} style={{ paddingTop: 14, paddingHorizontal: 24, gap: 4 }}>
      <Text style={{ fontFamily: F.serif, fontSize: size, lineHeight: size * 1.05, color: t.ink }}>{a}<Text style={{ fontFamily: F.serifItalic }}>{b}</Text></Text>
      <Text style={{ fontSize: 13, fontFamily: F[700], color: t.muted }}>{sub}</Text>
    </Rise>
  );
}

// ---- Skin hub (tab) --------------------------------------------------------------
export function SkinHub() {
  const t = useTheme();
  const { s, dispatch } = useStore();
  const insets = useSafeAreaInsets();
  const info = cycleInfo(s.cycle, s.today);
  const phase = info?.phase ?? 'follicular';
  const hub = SKIN_HUB[phase];
  const done = s.routine[s.today] ?? [];
  const pat = skinPattern(s.cycle, s.skin);
  const tiles: [string, string, string, string, string, string, boolean][] = [
    ['/skin-diary', 'Skin diary', s.skin[s.today] ? 'Logged today' : 'Log today', t.tintPeriod, t.onTintPeriod, P.camera, false],
    ['/skin-pattern', 'Your pattern', pat.ready ? 'New insight' : `${pat.logs} of 14 logs`, t.tintFoll, t.onTintFoll, P.spark, pat.ready],
    ['/shelf', 'My shelf', `${s.shelf.length} product${s.shelf.length === 1 ? '' : 's'}`, t.tintLut, t.onTintLut, P.bottle, false],
  ];
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
        <Rise delay={0} style={[st.hero, { paddingTop: Math.max(50, insets.top + 6), backgroundColor: t.tintPeriod }]}>
          <View style={[st.heroDeco, { backgroundColor: t.hero.period.deco }]} />
          {info && <Text style={[st.chip, { color: t.onTintLut, backgroundColor: t.tintLut }]}>{PHASE_SHORT[phase]} · day {info.day}</Text>}
          <View style={{ gap: 4 }}>
            <Text accessibilityRole="header" style={{ fontFamily: F.serifItalic, fontSize: 46, lineHeight: 46, color: t.ink }}>{PHASES[phase].skin.title}</Text>
            <Text style={{ fontSize: 14, fontFamily: F[600], color: t.onTintPeriod }}>{hub.line}</Text>
          </View>
        </Rise>
        <Rise delay={50} style={{ marginTop: 14, marginHorizontal: 16, flexDirection: 'row', gap: 8 }}>
          {tiles.map(([href, a, b, bg, ink, d, dot]) => (
            <Tap key={href} accessibilityRole="link" accessibilityLabel={`${a}, ${b}`} onPress={() => router.push(href as any)} style={[st.tile, { backgroundColor: t.card, borderColor: t.line }]}>
              {dot && <View accessibilityLabel="New" style={{ position: 'absolute', top: 12, right: 12, width: 8, height: 8, borderRadius: 4, backgroundColor: t.phase.period }} />}
              <View style={[st.ic34, { backgroundColor: bg }]}><PathIcon d={d} size={17} color={ink} /></View>
              <View style={{ gap: 1 }}>
                <Text style={{ fontSize: 13, fontFamily: F[800], color: t.ink }}>{a}</Text>
                <Text style={{ fontSize: 11, fontFamily: F[700], color: t.muted }}>{b}</Text>
              </View>
            </Tap>
          ))}
        </Rise>
        <Rise delay={100} style={{ paddingTop: 16, paddingHorizontal: 16, gap: 8 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', paddingHorizontal: 8, paddingBottom: 2 }}>
            <Text style={{ fontFamily: F.serif, fontSize: 24, lineHeight: 24, color: t.ink }}>Tonight’s <Text style={{ fontFamily: F.serifItalic }}>steps</Text></Text>
            <Text style={{ fontSize: 13, fontFamily: F[800], color: t.muted }}>{done.length} / {hub.steps.length} done</Text>
          </View>
          {hub.steps.map(([a, b], i) => <Step key={a} title={a} sub={b} on={done.includes(i)} onPress={() => dispatch({ type: 'routine', date: s.today, i })} />)}
        </Rise>
      </ScrollView>
    </View>
  );
}

function Step({ title, sub, on, onPress }: { title: string; sub: string; on: boolean; onPress: () => void }) {
  const t = useTheme();
  const pop = usePop(!on, 0.92);
  return (
    <Tap accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={title} onPress={onPress} style={[st.step, { backgroundColor: t.card, borderColor: t.line }]}>
      <Animated.View style={[st.box, on ? { backgroundColor: t.phase.period } : { backgroundColor: t.bg, borderWidth: 1.5, borderColor: t.check }, pop]}>
        <Icon name="check" size={16} color={on ? '#FFFFFF' : 'transparent'} width={3} />
      </Animated.View>
      <View style={{ gap: 2, flexGrow: 1, flexShrink: 1 }}>
        <Text style={{ fontSize: 15, fontFamily: F[800], color: t.ink, opacity: on ? 0.55 : 1, textDecorationLine: on ? 'line-through' : 'none' }}>{title}</Text>
        <Text style={{ fontSize: 13, fontFamily: F[600], color: t.muted }}>{sub}</Text>
      </View>
    </Tap>
  );
}

// ---- Skin diary ----------------------------------------------------------------------
export function SkinDiary() {
  const t = useTheme();
  const { s, dispatch } = useStore();
  const prev = s.skin[s.today];
  const [e, setE] = useState<SkinEntry>(prev ?? { zones: [], notes: [] });
  const [saved, setSaved] = useState(false);
  const info = cycleInfo(s.cycle, s.today);
  const tog = (k: 'zones' | 'notes', v: string) => setE({ ...e, [k]: e[k].includes(v) ? e[k].filter((x) => x !== v) : [...e[k], v] });
  const picked = ZONES.filter(([k]) => e.zones.includes(k)).map(([, l]) => l);
  const pickPhoto = async () => {
    if (e.photo) return setE({ ...e, photo: undefined });
    try {
      const IP = require('expo-image-picker');
      const r = await IP.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
      if (r.canceled || !r.assets?.[0]) return;
      let uri: string = r.assets[0].uri;
      if (Platform.OS !== 'web') {
        // Keep it in the app's private folder (not the camera roll, never uploaded).
        const { File, Directory, Paths } = require('expo-file-system');
        const dir = new Directory(Paths.document, 'skin');
        if (!dir.exists) dir.create();
        const dest = new File(dir, `${s.today}.jpg`);
        if (dest.exists) dest.delete();
        new File(uri).copy(dest);
        uri = dest.uri;
      }
      setE({ ...e, photo: uri });
    } catch {}
  };
  const save = () => { dispatch({ type: 'skinSave', date: s.today, entry: e }); setSaved(true); };
  const logged = Object.keys(s.skin).length;
  if (saved) {
    const ready = logged >= 14;
    return (
      <Page>
        <Header title="Skin diary" />
        <View style={{ alignItems: 'center', paddingTop: 110, paddingHorizontal: 28, gap: 14 }}>
          <Rise delay={0} style={[st.okRing, { backgroundColor: t.tintPeriod }]}>
            <View style={[st.okDot, { backgroundColor: t.action }]}><Icon name="check" size={26} color={t.plusOnAction} width={3} /></View>
          </Rise>
          <Rise delay={50}><Text style={{ fontFamily: F.serif, fontSize: 38, lineHeight: 39.9, color: t.ink, textAlign: 'center' }}>{logged} day{logged === 1 ? '' : 's'} <Text style={{ fontFamily: F.serifItalic }}>logged</Text></Text></Rise>
          <Rise delay={100}><Text style={{ fontSize: 15, fontFamily: F[600], color: t.muted, lineHeight: 21.75, textAlign: 'center' }}>{ready ? 'Your skin pattern is ready to explore.' : `Log ${14 - logged} more day${14 - logged === 1 ? '' : 's'} to see your pattern.`}</Text></Rise>
        </View>
        <Bottom>
          <Cta label="See your pattern" arrow={false} onPress={() => router.replace('/skin-pattern')} />
          <LinkBtn label="Back to Skin" onPress={() => goBack('/skin')} />
        </Bottom>
      </Page>
    );
  }
  return (
    <Page>
      <Header title="Skin diary" />
      <Title a="How’s your skin " b="today?" sub={`${dayLabel(s.today)}${info ? ` · cycle day ${info.day}` : ''}`} />
      <Rise delay={100} style={{ marginTop: 14, marginHorizontal: 16, flexDirection: 'row', gap: 6 }}>
        <View accessibilityRole="radiogroup" accessibilityLabel="Skin today" style={{ flexDirection: 'row', gap: 6, flex: 1 }}>
          {RATES.map(([label, c], k) => <Rate key={label} label={label} color={c} on={e.rate === k} onPress={() => setE({ ...e, rate: k })} />)}
        </View>
      </Rise>
      <Rise delay={150} style={[st.faceCard, { backgroundColor: t.card, borderColor: t.line }]}>
        <View style={{ width: 160, height: 180, flexShrink: 0 }}>
          <AvatarFace look={s.avatar} width={160} height={180} />
          {ZONES.map(([k, label, x, y]) => <Zone key={k} label={label} x={x} y={y} on={e.zones.includes(k)} onPress={() => tog('zones', k)} />)}
        </View>
        <View style={{ gap: 6, flex: 1 }}>
          <Text style={[LABEL, { color: t.muted }]}>Where</Text>
          <Text style={{ fontSize: 16, fontFamily: F[800], lineHeight: 20.8, color: t.ink }}>{picked.length ? picked.join(', ') : 'No spots'}</Text>
          <Text style={{ fontSize: 12, fontFamily: F[600], color: t.muted, lineHeight: 16.8 }}>Tap where you see spots.</Text>
          <Tap accessibilityRole="link" onPress={() => router.push('/avatar-edit')}>
            <Text style={{ fontSize: 12, fontFamily: F[800], color: t.ink, textDecorationLine: 'underline' }}>Change face</Text>
          </Tap>
        </View>
      </Rise>
      <Rise delay={200} style={{ paddingTop: 14, paddingHorizontal: 24, gap: 8 }}>
        <Text style={[LABEL, { color: t.muted }]}>What you notice</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {NOTES.map((n) => {
            const on = e.notes.includes(n);
            return (
              <Tap key={n} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => tog('notes', n)} style={[st.pill, on ? { backgroundColor: t.tintPeriod } : { backgroundColor: t.card, borderWidth: 1, borderColor: t.line }]}>
                <Text style={{ fontSize: 13, fontFamily: F[800], color: on ? t.onTintPeriod : t.ink }}>{n}</Text>
              </Tap>
            );
          })}
        </View>
      </Rise>
      <Rise delay={250}>
        <Tap accessibilityRole="button" onPress={pickPhoto} style={[st.photo, e.photo ? { backgroundColor: t.card, borderWidth: 1, borderColor: t.line } : { borderWidth: 1.5, borderStyle: 'dashed', borderColor: t.check }]}>
          <View style={[st.thumb, { backgroundColor: e.photo ? t.hero.period.deco : t.tintPeriod }]}>
            {e.photo ? <Image source={{ uri: e.photo }} style={{ width: 44, height: 44, borderRadius: 14 }} accessibilityLabel="Your skin photo" /> : <PathIcon d={P.camera} size={20} color={t.onTintPeriod} />}
          </View>
          <View style={{ gap: 2 }}>
            <Text style={{ fontSize: 14, fontFamily: F[800], color: t.ink }}>{e.photo ? 'Photo added' : 'Add a photo'}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <PathIcon d={P.lock} size={12} color={t.muted} width={2} />
              <Text style={{ fontSize: 12, fontFamily: F[600], color: t.muted }}>Private, stays on your phone</Text>
            </View>
          </View>
        </Tap>
      </Rise>
      <Bottom><Cta label="Save" arrow={false} onPress={save} /></Bottom>
    </Page>
  );
}

function Rate({ label, color, on, onPress }: { label: string; color: string; on: boolean; onPress: () => void }) {
  const t = useTheme();
  const pop = usePop(on, 1.05);
  return (
    <Tap accessibilityRole="radio" accessibilityLabel={label} accessibilityState={{ checked: on }} onPress={onPress}
      style={[st.rate, on ? { backgroundColor: t.card, borderWidth: 1.5, borderColor: t.ink } : { borderWidth: 1, borderColor: t.line }, pop]}>
      <View style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: color }} />
      <Text style={{ fontSize: 11, fontFamily: F[800], color: t.ink }}>{label}</Text>
    </Tap>
  );
}

function Zone({ label, x, y, on, onPress }: { label: string; x: number; y: number; on: boolean; onPress: () => void }) {
  const pop = usePop(!on, 0.85);
  return (
    <Tap accessibilityRole="checkbox" accessibilityLabel={label} accessibilityState={{ checked: on }} onPress={onPress}
      style={[{ position: 'absolute', left: x, top: y, width: 36, height: 36, borderRadius: 18 },
        on ? { borderWidth: 2, borderColor: '#FFFFFF', backgroundColor: 'rgba(224,86,127,0.78)', boxShadow: '0 0 0 6px rgba(224,86,127,0.22)' } : { borderWidth: 1.5, borderStyle: 'dashed', borderColor: '#B07F6E', backgroundColor: 'rgba(255,255,255,0.3)' }, pop]} />
  );
}

// ---- Skin pattern ----------------------------------------------------------------------
export function SkinPattern() {
  const t = useTheme();
  const { s, dispatch } = useStore();
  const p = skinPattern(s.cycle, s.skin);
  const L = p.bars.length;
  const pl = s.cycle.settings.periodLength;
  const zone = ZONES.find(([k]) => k === p.zone)?.[1].toLowerCase();
  const phaseWord: Record<string, string> = { ovulation: 'Around ovulation', follicular: 'In your follicular phase', luteal: 'In your luteal phase', period: 'During your period' };
  return (
    <Page>
      <Header title="Skin pattern" />
      <Title a="Your skin " b="pattern" sub={`Based on ${p.cycles} cycle${p.cycles === 1 ? '' : 's'} · ${p.logs} logs`} />
      <Rise delay={100} style={[st.patCard, { backgroundColor: t.tintPeriod }]}>
        {p.ready && zone && p.daysBefore != null ? (
          <Text style={{ fontSize: 17, fontFamily: F[800], lineHeight: 22.95, color: t.dark ? t.onTintPeriod : '#4A1028' }}>
            You often break out on your <Text style={{ fontFamily: F.serifItalic, fontSize: 22, lineHeight: 29.7 }}>{zone}</Text> about {p.daysBefore} day{p.daysBefore === 1 ? '' : 's'} before your period.
          </Text>
        ) : (
          <Text style={{ fontSize: 17, fontFamily: F[800], lineHeight: 22.95, color: t.dark ? t.onTintPeriod : '#4A1028' }}>Log {Math.max(0, 14 - p.logs)} more days to see when your skin changes.</Text>
        )}
        <Text style={{ fontSize: 11, fontFamily: F[800], letterSpacing: 0.88, textTransform: 'uppercase', color: t.onTintPeriod }}>Breakouts by cycle day</Text>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 3, minHeight: 72, marginTop: -4 }} accessibilityLabel={p.peak ? `Breakouts by cycle day, highest on days ${p.peak[0]} to ${p.peak[1]}` : 'Not enough logs yet'}>
          {p.bars.map((v, i) => {
            const d = i + 1, hi = !!p.peak && d >= p.peak[0] && d <= p.peak[1];
            return <BarSeg key={d} index={i} pulse={false} dim={hi ? 1 : 0.4} style={{ flex: 1, height: Math.max(6, 6 + v * 66), borderRadius: 3, transformOrigin: 'bottom', backgroundColor: hi ? '#C93A6E' : t.phase[phaseForDay(d, L, pl)] }} />;
          })}
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {['Day 1', 'Ovulation', `Day ${L}`].map((x) => <Text key={x} style={{ fontSize: 11, fontFamily: F[800], color: t.onTintPeriod }}>{x}</Text>)}
        </View>
      </Rise>
      <Rise delay={150} style={{ marginTop: 12, marginHorizontal: 16, gap: 8 }}>
        {p.oilyFrom != null && <Insight d={P.drop} bg={t.tintOv} ink={t.onTintOv} a={`Oily skin starts around day ${p.oilyFrom}`} b={p.oilyCycles >= 2 ? 'Seen in both cycles' : 'Seen in 1 cycle so far'} />}
        {p.best && <Insight d={P.sun} bg={t.tintFoll} ink={t.onTintFoll} a={`Your best skin days: ${p.best[0]}–${p.best[1]}`} b={phaseWord[p.bestPhase ?? 'ovulation']} />}
      </Rise>
      <Rise delay={200}>
        <Tap accessibilityRole="switch" accessibilityState={{ checked: s.shareAnon }} onPress={() => dispatch({ type: 'shareAnon', on: !s.shareAnon })} style={[st.share, { borderColor: t.line, backgroundColor: t.panel }]}>
          <View style={{ gap: 2, flexShrink: 1 }}>
            <Text style={{ fontSize: 14, fontFamily: F[800], color: t.onTintLut }}>Help improve forecasts</Text>
            <Text style={{ fontSize: 12, fontFamily: F[600], lineHeight: 16.2, color: t.onTintLut }}>Share anonymously. No photos, no names. Change anytime.</Text>
          </View>
          <Switch on={s.shareAnon} trackOff={t.line} trackOn={t.action} knobOff={t.dark ? t.muted : '#FFFFFF'} knobOn={t.accent} />
        </Tap>
      </Rise>
      <Text style={{ paddingTop: 10, paddingHorizontal: 28, fontSize: 11, fontFamily: F[600], color: t.muted, lineHeight: 15.4 }}>Patterns, not a diagnosis. See a dermatologist for painful or lasting acne.</Text>
    </Page>
  );
}

function Insight({ d, bg, ink, a, b }: { d: string; bg: string; ink: string; a: string; b: string }) {
  const t = useTheme();
  return (
    <View style={[st.ins, { backgroundColor: t.card, borderColor: t.line }]}>
      <View style={[st.ic38, { backgroundColor: bg }]}><PathIcon d={d} size={18} color={ink} /></View>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 14, fontFamily: F[800], color: t.ink }}>{a}</Text>
        <Text style={{ fontSize: 12, fontFamily: F[600], color: t.muted }}>{b}</Text>
      </View>
    </View>
  );
}

// ---- Shelf -------------------------------------------------------------------------------
const JAR: Record<TipKey, string> = { every: '#C9B6F0', luteal: '#F4B6C9', period: '#F7D9C4', daily: '#FFE3A0', follicular: '#FFCDB3', new: '#FFC78A' };

export function Shelf() {
  const t = useTheme();
  const { s, dispatch } = useStore();
  const [tab, setTab] = useState<0 | 1 | 2>(0);
  const [sheet, setSheet] = useState<null | 'add' | 'scan'>(null);
  const tag = (k: TipKey): [string, string] => k === 'every' ? [t.tintLut, t.onTintLut] : k === 'luteal' || k === 'period' ? [t.tintPeriod, t.onTintPeriod] : k === 'daily' ? [t.tintOv, t.onTintOv] : k === 'follicular' ? [t.tintFoll, t.onTintFoll] : [t.action, t.onAction];
  const list = shelfFilter(s.shelf, tab);
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
        <Header title="My shelf" />
        <Title a="My " b="shelf" sub="What you use, and when it works best." />
        <Rise delay={100} style={{ marginTop: 14, marginHorizontal: 16, flexDirection: 'row', gap: 8 }}>
          <Tap accessibilityRole="button" onPress={() => setSheet('add')} style={[st.btn, { backgroundColor: t.action }]}>
            <Icon name="plus" size={16} color={t.plusOnAction} width={2.4} />
            <Text style={{ fontSize: 14, fontFamily: F[800], color: t.onAction }}>Add product</Text>
          </Tap>
          <Tap accessibilityRole="button" onPress={() => setSheet('scan')} style={[st.btn, { backgroundColor: t.card, borderWidth: 1, borderColor: t.line }]}>
            <PathIcon d={P.scan} size={18} color={t.ink} />
            <Text style={{ fontSize: 14, fontFamily: F[800], color: t.ink }}>Scan</Text>
          </Tap>
        </Rise>
        <Rise delay={150} style={[st.tabs, { backgroundColor: t.card, borderColor: t.line }]}>
          {(['All', 'Morning', 'Night'] as const).map((l, k) => (
            <Tap key={l} accessibilityRole="tab" accessibilityState={{ selected: tab === k }} onPress={() => setTab(k as 0 | 1 | 2)} style={[st.tab, tab === k && { backgroundColor: t.action }]}>
              <Text style={{ fontSize: 14, fontFamily: F[800], color: tab === k ? t.onAction : t.ink }}>{l}</Text>
            </Tap>
          ))}
        </Rise>
        <Rise delay={200} style={{ marginTop: 12, marginHorizontal: 16, gap: 8 }}>
          {list.length === 0 && (
            <View style={[st.prod, { backgroundColor: t.card, borderColor: t.line, padding: 16 }]}>
              <Text style={{ fontSize: 14, fontFamily: F[700], color: t.muted, lineHeight: 19.6, flex: 1 }}>Add the products you use. We’ll show when each one works best for your skin.</Text>
            </View>
          )}
          {list.map((p) => {
            const [bg, ink] = tag(p.tip);
            return (
              <View key={p.id} style={[st.prod, { backgroundColor: t.card, borderColor: t.line }]}>
                <View style={[st.jar, { backgroundColor: p.jar ?? JAR[p.tip] }]}><View style={[st.cap, { backgroundColor: '#2B1B26' }]} /></View>
                <View style={{ gap: 3, flexGrow: 1, flexShrink: 1 }}>
                  <Text style={{ fontSize: 14, fontFamily: F[800], color: t.ink }}>{p.name}</Text>
                  <Text style={{ fontSize: 12, fontFamily: F[700], color: t.muted }}>{whenLabel(p)}</Text>
                </View>
                <Text style={[st.tag, { backgroundColor: bg, color: ink }]}>{TIP_LABEL[p.tip]}</Text>
              </View>
            );
          })}
        </Rise>
      </ScrollView>
      {sheet && <AddSheet scan={sheet === 'scan'} onClose={() => setSheet(null)} onAdd={(product) => { dispatch({ type: 'addProduct', product }); setTab(0); setSheet(null); }} />}
    </View>
  );
}

function AddSheet({ scan, onClose, onAdd }: { scan: boolean; onClose: () => void; onAdd: (p: Product) => void }) {
  const t = useTheme();
  const [name, setName] = useState('');
  const [when, setWhen] = useState<Product['when']>('both');
  const { bottom } = useTop();
  return (
    <>
      <Animated.View entering={FadeIn.duration(300)} style={[StyleSheet.absoluteFill, { backgroundColor: t.scrim }]}><Tap accessibilityLabel="Close" onPress={onClose} style={{ flex: 1 }} /></Animated.View>
      <Animated.View entering={SlideInDown.duration(450)} style={[st.sheet, { backgroundColor: t.bg, paddingBottom: bottom }]}>
        <View style={{ alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: t.line }} />
        <Text style={{ fontFamily: F.serif, fontSize: 32, lineHeight: 33.6, color: t.ink }}>Add a <Text style={{ fontFamily: F.serifItalic }}>product</Text></Text>
        {scan && <Text style={{ fontSize: 13, fontFamily: F[700], color: t.onTintLut, backgroundColor: t.panel, padding: 12, borderRadius: 16, overflow: 'hidden' }}>Barcode scanning is coming soon. Type the name for now.</Text>}
        <TextInput value={name} onChangeText={setName} placeholder="e.g. Vitamin C serum" placeholderTextColor={t.muted} autoFocus accessibilityLabel="Product name" maxLength={40}
          style={{ minHeight: 50, borderRadius: 16, borderWidth: 1, borderColor: t.line, backgroundColor: t.card, paddingHorizontal: 14, fontSize: 15, fontFamily: F[600], color: t.ink }} />
        <View style={[st.tabs, { marginTop: 0, marginHorizontal: 0, backgroundColor: t.card, borderColor: t.line }]}>
          {([['am', 'Morning'], ['pm', 'Night'], ['both', 'Both']] as const).map(([k, l]) => (
            <Tap key={k} accessibilityRole="radio" accessibilityState={{ checked: when === k }} onPress={() => setWhen(k)} style={[st.tab, when === k && { backgroundColor: t.action }]}>
              <Text style={{ fontSize: 14, fontFamily: F[800], color: when === k ? t.onAction : t.ink }}>{l}</Text>
            </Tap>
          ))}
        </View>
        <Cta label="Add to shelf" arrow={false} disabled={!name.trim()} onPress={() => onAdd({ id: 'p' + Date.now(), name: name.trim(), when, tip: 'new' })} />
      </Animated.View>
    </>
  );
}

// ---- Edit avatar -------------------------------------------------------------------------
export function AvatarEdit() {
  const t = useTheme();
  const { s, dispatch } = useStore();
  const [look, setLook] = useState<AvatarLook>(s.avatar);
  return (
    <Page>
      <Header title="Edit avatar" back="/skin-diary" />
      <Rise delay={50} style={{ paddingTop: 14, paddingHorizontal: 24, gap: 4 }}>
        <Text style={{ fontFamily: F.serif, fontSize: 38, lineHeight: 39.9, color: t.ink }}>Your <Text style={{ fontFamily: F.serifItalic }}>avatar</Text></Text>
        <Text style={{ fontSize: 14, fontFamily: F[600], color: t.muted }}>Used for your skin diary face map.</Text>
      </Rise>
      <AvatarPicker look={look} set={(p) => setLook({ ...look, ...p })} />
      <Bottom><Cta label="Save" arrow={false} onPress={() => { dispatch({ type: 'patch', patch: { avatar: look } }); goBack('/skin-diary'); }} /></Bottom>
    </Page>
  );
}

const st = StyleSheet.create({
  round: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  hero: { borderBottomLeftRadius: 40, borderBottomRightRadius: 40, paddingHorizontal: 20, paddingBottom: 24, overflow: 'hidden', gap: 14 },
  heroDeco: { position: 'absolute', right: -60, top: -30, width: 230, height: 230, borderRadius: 115 },
  chip: { alignSelf: 'flex-start', fontSize: 12, fontFamily: F[800], paddingVertical: 7, paddingHorizontal: 12, borderRadius: 14, overflow: 'hidden' },
  tile: { flex: 1, height: 92, borderRadius: 22, borderWidth: 1, padding: 12, justifyContent: 'space-between' },
  ic34: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  ic38: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  step: { minHeight: 64, borderWidth: 1, borderRadius: 20, paddingVertical: 12, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 12 },
  box: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  rate: { flex: 1, minHeight: 66, borderRadius: 18, alignItems: 'center', justifyContent: 'center', gap: 6 },
  faceCard: { marginTop: 14, marginHorizontal: 16, borderWidth: 1, borderRadius: 24, padding: 14, flexDirection: 'row', gap: 14, alignItems: 'center' },
  pill: { minHeight: 40, paddingHorizontal: 14, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  photo: { marginTop: 14, marginHorizontal: 16, minHeight: 64, borderRadius: 20, paddingVertical: 10, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 12 },
  thumb: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', flexShrink: 0, overflow: 'hidden' },
  okRing: { width: 120, height: 120, borderRadius: 60, alignItems: 'center', justifyContent: 'center' },
  okDot: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  patCard: { marginTop: 14, marginHorizontal: 16, borderRadius: 28, padding: 16, gap: 12 },
  ins: { borderWidth: 1, borderRadius: 22, paddingVertical: 12, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 12 },
  share: { marginTop: 12, marginHorizontal: 16, borderRadius: 22, borderWidth: 1, paddingVertical: 12, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  btn: { flex: 1, minHeight: 48, borderRadius: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  tabs: { marginTop: 12, marginHorizontal: 16, borderWidth: 1, borderRadius: 22, padding: 4, flexDirection: 'row', gap: 4 },
  tab: { flex: 1, minHeight: 40, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  prod: { minHeight: 64, borderWidth: 1, borderRadius: 20, paddingVertical: 8, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 12 },
  jar: { width: 30, height: 42, borderRadius: 9, marginTop: 6, flexShrink: 0 },
  cap: { position: 'absolute', left: 7, top: -7, width: 16, height: 9, borderRadius: 3 },
  tag: { flexShrink: 0, fontSize: 11, fontFamily: F[800], paddingVertical: 5, paddingHorizontal: 9, borderRadius: 10, overflow: 'hidden' },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, borderTopLeftRadius: 36, borderTopRightRadius: 36, paddingTop: 12, paddingHorizontal: 20, gap: 14 },
});
