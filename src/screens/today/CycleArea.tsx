// Cycle area (board G2Cycle): phase hero, mood, next period + fertile days.
import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import Animated from 'react-native-reanimated';
import { router } from 'expo-router';
import { Text } from '@/ui/Text';
import { F, useTheme } from '@/theme/theme';
import { useStore } from '@/state/store';
import { cycleInfo, phaseForDay } from '@/lib/cycle';
import { MONTHS, parts } from '@/lib/dates';
import { PHASES, heroLine } from '@/lib/content';
import { keyDates } from '@/lib/areas';
import { stageRules } from '@/lib/lifeStage';
import { Icon, IconName, MoodFace } from '@/ui/Icon';
import { BarSeg, Float, Tap, usePop } from '@/ui/motion';
import { LABEL, Tint, useTints } from './parts';

const MOODS = ['Low', 'Meh', 'Okay', 'Good', 'Great'];
const short = (d: string) => { const p = parts(d); return `${MONTHS[p.m].slice(0, 3)} ${p.d}`; };

export function CycleArea() {
  const t = useTheme();
  const tints = useTints();
  const { s, dispatch } = useStore();
  const info = cycleInfo(s.cycle, s.today);
  const phase = info?.phase ?? 'follicular';
  const rules = stageRules(s.lifeStage);
  const hero = t.hero[phase];
  const mood = s.logs[s.today]?.mood ?? -1;
  const kd = info && rules.predict ? keyDates(info, s.today) : null;
  const fertileRange = kd ? (parts(kd.fertile[0]).m === parts(kd.fertile[1]).m ? `${short(kd.fertile[0])}–${parts(kd.fertile[1]).d}` : `${short(kd.fertile[0])}–${short(kd.fertile[1])}`) : '';

  return (
    <>
      <View style={[st.hero, { backgroundColor: hero.bg }]}>
        <View style={[st.heroDeco, { backgroundColor: hero.deco }]} />
        <Float style={st.moon}>
          <Svg width={86} height={86} viewBox="0 0 86 86">
            <Circle cx={43} cy={43} r={30} fill={t.moon} />
            <Circle cx={56} cy={34} r={27} fill={hero.deco} />
            <Circle cx={14} cy={18} r={2.5} fill={t.moon} />
            <Circle cx={74} cy={72} r={2} fill={t.moon} />
          </Svg>
        </Float>
        {info ? (
          <View style={{ gap: 2 }}>
            <Text style={[LABEL, { color: hero.lab }]}>Cycle day {info.day}</Text>
            <Text style={[st.heroTitle, { color: hero.tit }]}>{rules.phases ? PHASES[phase].name : s.lifeStage === 3 ? 'Pregnancy' : 'Your cycle'}</Text>
            <Text style={{ fontSize: 14, fontFamily: F[600], color: hero.lab }}>{heroLine(info, { irregular: s.irregular, stage: s.lifeStage })}</Text>
          </View>
        ) : (
          <View style={{ gap: 2 }}>
            <Text style={[LABEL, { color: hero.lab }]}>Welcome</Text>
            <Text style={[st.heroTitle, { color: hero.tit }]}>Your rhythm</Text>
            <Text style={{ fontSize: 14, fontFamily: F[600], color: hero.lab }}>Log your period to see predictions</Text>
          </View>
        )}
        {info && rules.phases && (
          <View style={st.bar} accessibilityLabel={`Cycle day ${info.day} of ${info.cycleLength}`}>
            {Array.from({ length: info.cycleLength }, (_, i) => {
              const d = i + 1;
              const isToday = d === Math.min(info.day, info.cycleLength);
              const c = t.phase[phaseForDay(d, info.cycleLength, info.periodLength)];
              return <BarSeg key={d} index={d} pulse={isToday} dim={isToday || d < info.day ? 1 : 0.4} style={isToday ? [st.segToday, { backgroundColor: t.action }] : [st.seg, { backgroundColor: c }]} />;
            })}
          </View>
        )}
        <Tap accessibilityRole="link" onPress={() => router.push('/log')} style={[st.logBtn, { backgroundColor: t.action }]}>
          <Icon name="plus" size={16} color={t.plusOnAction} width={2.4} />
          <Text style={{ fontSize: 13, fontFamily: F[800], color: t.onAction }}>Log today</Text>
        </Tap>
      </View>

      {s.firstDay && (
        <View style={[st.card, { backgroundColor: t.card, borderColor: t.line, padding: 16, gap: 12 }]}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ fontFamily: F.serif, fontSize: 26, lineHeight: 26, color: t.ink }}>Your first <Text style={{ fontFamily: F.serifItalic }}>day</Text></Text>
            <Tap onPress={() => dispatch({ type: 'dismissTip' })} style={[st.gotIt, { backgroundColor: t.action }]}>
              <Text style={{ fontSize: 13, fontFamily: F[800], color: t.onAction }}>Got it</Text>
            </Tap>
          </View>
          {([['1', 'Tap + to log', 'Mood, flow or symptoms. Ten seconds a day.', t.tintPeriod, t.onTintPeriod], ['2', 'Your phase guides you', 'Tips change as your cycle moves.', t.tintLut, t.onTintLut], ['3', 'Pick an area above', 'Skin, Move, Eat and more, one at a time.', t.tintOv, t.onTintOv]] as const).map(([n, a, b, bg, ink]) => (
            <View key={n} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={[st.num, { backgroundColor: bg }]}><Text style={{ fontSize: 14, fontFamily: F[800], color: ink }}>{n}</Text></View>
              <View style={{ gap: 1, flex: 1 }}>
                <Text style={{ fontSize: 14, fontFamily: F[800], color: t.ink }}>{a}</Text>
                <Text style={{ fontSize: 12, fontFamily: F[600], color: t.muted }}>{b}</Text>
              </View>
            </View>
          ))}
        </View>
      )}

      {s.spaces.mood && (
        <View style={[st.card, st.moodRow, { backgroundColor: t.card, borderColor: t.line }]}>
          <Text style={{ fontSize: 14, fontFamily: F[800], color: t.ink }}>{mood === -1 ? 'Your mood' : 'Feeling ' + MOODS[mood].toLowerCase()}</Text>
          <View style={{ flexDirection: 'row', gap: 2 }} accessibilityRole="radiogroup" accessibilityLabel="How do you feel?">
            {MOODS.map((name, i) => (
              <MoodBtn key={name} i={i} name={name} on={mood === i} dim={mood !== -1 && mood !== i} onPress={() => dispatch({ type: 'mood', date: s.today, mood: i })} />
            ))}
          </View>
        </View>
      )}

      {kd && (
        <View style={st.tiles}>
          <DateTile tint={tints.skin} icon="skin" label="Next period" value={short(kd.next)} />
          {rules.fertile && <DateTile tint={tints.eat} icon="sun" label="Fertile" value={fertileRange} />}
        </View>
      )}
    </>
  );
}

function DateTile({ tint, icon, label, value }: { tint: Tint; icon: IconName; label: string; value: string }) {
  return (
    <Tap accessibilityRole="link" accessibilityLabel={`${label}: ${value}`} onPress={() => router.push('/calendar')} style={[st.tile, { backgroundColor: tint.bg }]}>
      <View style={[st.tileDeco, { backgroundColor: tint.deco }]} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Icon name={icon} size={16} color={tint.ink} width={2} />
        <Text style={[LABEL, { color: tint.ink }]}>{label}</Text>
      </View>
      <Text style={{ fontFamily: F.serifItalic, fontSize: 26, lineHeight: 27.3, color: tint.ink }}>{value}</Text>
    </Tap>
  );
}

function MoodBtn({ i, name, on, dim, onPress }: { i: number; name: string; on: boolean; dim: boolean; onPress: () => void }) {
  const t = useTheme();
  const pop = usePop(on);
  return (
    <Tap accessibilityRole="radio" accessibilityLabel={name} accessibilityState={{ selected: on }} onPress={onPress} style={{ width: 42, height: 44 }}>
      <Animated.View style={[st.moodBtn, { backgroundColor: on ? t.moodTints[i] : 'transparent', opacity: dim ? 0.45 : 1 }, pop]}>
        <MoodFace k={i} color={t.ink} />
      </Animated.View>
    </Tap>
  );
}

const st = StyleSheet.create({
  hero: { marginTop: 16, marginHorizontal: 16, borderRadius: 32, paddingTop: 22, paddingHorizontal: 22, paddingBottom: 20, overflow: 'hidden', gap: 14 },
  heroDeco: { position: 'absolute', right: -40, top: -40, width: 180, height: 180, borderRadius: 90 },
  moon: { position: 'absolute', right: 22, top: 18 },
  heroTitle: { fontFamily: F.serifItalic, fontSize: 44, lineHeight: 46.2 },
  bar: { flexDirection: 'row', gap: 3, alignItems: 'center', height: 18 },
  seg: { flex: 1, height: 8, borderRadius: 4, transformOrigin: 'bottom' },
  segToday: { flex: 1, height: 18, borderRadius: 5, transformOrigin: 'bottom' },
  logBtn: { alignSelf: 'flex-start', minHeight: 40, paddingLeft: 12, paddingRight: 16, borderRadius: 20, flexDirection: 'row', alignItems: 'center', gap: 6 },
  card: { marginTop: 12, marginHorizontal: 16, borderWidth: 1, borderRadius: 28 },
  gotIt: { minHeight: 44, paddingHorizontal: 14, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  num: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  moodRow: { minHeight: 56, paddingLeft: 16, paddingRight: 6, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  moodBtn: { width: 42, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  tiles: { marginTop: 12, marginHorizontal: 16, flexDirection: 'row', gap: 10 },
  tile: { flex: 1, borderRadius: 26, paddingVertical: 14, paddingHorizontal: 16, gap: 6, overflow: 'hidden' },
  tileDeco: { position: 'absolute', right: -24, bottom: -24, width: 80, height: 80, borderRadius: 40 },
});
