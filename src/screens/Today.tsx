// Today: matches prototype boards Main / MainPeriod / MainFollicular /
// MainOvulation / MainFocus / MainNew / MainDark.
import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/ui/Text';
import Svg, { Circle } from 'react-native-svg';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated from 'react-native-reanimated';
import { F, useTheme } from '@/theme/theme';
import { useStore } from '@/state/store';
import { cycleInfo, phaseForDay } from '@/lib/cycle';
import { addDays, diffDays, longDay, parts, weekStart } from '@/lib/dates';
import { PHASES, heroLine } from '@/lib/content';
import { SpaceKey, TAB_LABEL, suggestions } from '@/lib/nav';
import { Icon, MoodFace } from '@/ui/Icon';
import { BarSeg, Float, GrowX, Rise, Tap, usePop } from '@/ui/motion';
import { useHabitsToday } from './Spaces';
import { isDone, titleOf, todoTab } from '@/lib/habits';
import { insights } from '@/lib/insights';
import { stageRules } from '@/lib/lifeStage';

const MOODS = ['Low', 'Meh', 'Okay', 'Good', 'Great'];
const LABEL = { fontSize: 12, fontFamily: F[800], letterSpacing: 0.96, textTransform: 'uppercase' } as const;

export default function Today() {
  const t = useTheme();
  const { s, dispatch } = useStore();
  const insets = useSafeAreaInsets();
  const info = cycleInfo(s.cycle, s.today);
  const phase = info?.phase ?? 'follicular';
  const rules = stageRules(s.lifeStage);
  const hero = t.hero[phase];
  const pc = PHASES[phase];
  const log = s.logs[s.today];
  const mood = log?.mood ?? -1;
  const on = s.spaces;
  const rits = ([['work', 'Move', pc.move, t.tintFoll, t.onTintFoll, '/workouts'], ['food', 'Eat', pc.eat, t.tintOv, t.onTintOv, '/food']] as const).filter((r) => on[r[0]]);
  const sugs = suggestions(on);
  const hb = useHabitsToday();
  const energyPhase = on.ins ? insights(s.cycle, s.logs).energyPhase : null;
  const hpct = hb.total ? Math.round((hb.done.length / hb.total) * 100) : 0;
  const nextUp = todoTab(s.todos, 0, s.today).filter((x) => !x.done);

  // Week strip: Monday to Sunday of this week.
  const ws = weekStart(s.today);
  const week = Array.from({ length: 7 }, (_, i) => addDays(ws, i));
  const dayColor = (date: string) => {
    if (!info) return t.phase.follicular;
    const d = diffDays(info.lastStart, date);
    const cd = ((d % info.cycleLength) + info.cycleLength) % info.cycleLength + 1;
    return t.phase[phaseForDay(cd, info.cycleLength, info.periodLength)];
  };

  let k = 0;
  const next = () => Math.min(k++, 6) * 50;

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
        <Rise delay={next()} style={[st.header, { paddingTop: Math.max(54, insets.top + 10) }]}>
          <View style={{ gap: 2 }}>
            <Text style={[st.caption, { color: t.muted }]}>{longDay(s.today)}</Text>
            <Text style={[st.greet, { color: t.ink }]}>
              {s.name ? <>Hello, <Text style={st.greetName}>{s.name}</Text></> : <>Hello <Text style={st.greetName}>there</Text></>}
            </Text>
          </View>
          <Tap accessibilityRole="link" accessibilityLabel="Profile" onPress={() => router.push('/profile')} style={[st.avatar, { backgroundColor: t.tintLut }]}>
            <Text style={{ fontSize: 16, fontFamily: F[800], color: t.onTintLut }}>{s.name ? s.name.slice(0, 1).toUpperCase() : '·'}</Text>
          </Tap>
        </Rise>

        <Rise delay={next()} style={st.week}>
          {week.map((date) => {
            const sel = date === s.today;
            return (
              <View key={date} style={st.weekCol}>
                <Text style={{ fontSize: 12, fontFamily: F[700], color: t.muted }}>{'MTWTFSS'[week.indexOf(date)]}</Text>
                <View style={[st.bubble, sel && { backgroundColor: t.action }]}>
                  <Text style={{ fontSize: 15, fontFamily: F[700], color: sel ? t.onAction : t.ink }}>{parts(date).d}</Text>
                </View>
                <View style={[st.dot, { backgroundColor: dayColor(date) }]} />
              </View>
            );
          })}
        </Rise>

        <Rise delay={next()} style={[st.hero, { backgroundColor: hero.bg }]}>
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
              <Text style={[st.heroTitle, { color: hero.tit }]}>{rules.phases ? pc.name : s.lifeStage === 3 ? 'Pregnancy' : 'Your cycle'}</Text>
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
                return (
                  <BarSeg key={d} index={d} pulse={isToday} dim={isToday || d < info.day ? 1 : 0.4} style={isToday ? [st.segToday, { backgroundColor: t.action }] : [st.seg, { backgroundColor: c }]} />
                );
              })}
            </View>
          )}
          <Tap accessibilityRole="link" onPress={() => router.push('/log')} style={[st.logBtn, { backgroundColor: t.action }]}>
            <Icon name="plus" size={16} color={t.plusOnAction} width={2.4} />
            <Text style={{ fontSize: 13, fontFamily: F[800], color: t.onAction }}>Log today</Text>
          </Tap>
        </Rise>

        {s.firstDay && (
          <Rise delay={next()} style={[st.card, { backgroundColor: t.card, borderColor: t.line, padding: 16, gap: 12 }]}>
            <View style={st.rowBetween}>
              <Text style={[st.serif26, { color: t.ink }]}>Your first <Text style={{ fontFamily: F.serifItalic }}>day</Text></Text>
              <Tap onPress={() => dispatch({ type: 'dismissTip' })} style={[st.gotIt, { backgroundColor: t.action }]}>
                <Text style={{ fontSize: 13, fontFamily: F[800], color: t.onAction }}>Got it</Text>
              </Tap>
            </View>
            {([['1', 'Tap + to log', 'Mood, flow or symptoms. Ten seconds a day.', t.tintPeriod, t.onTintPeriod], ['2', 'Your phase guides you', 'Tips change as your cycle moves.', t.tintLut, t.onTintLut], ['3', 'Add spaces when ready', 'Start small. Turn on more anytime.', t.tintOv, t.onTintOv]] as const).map(([n, a, b, bg, ink]) => (
              <View key={n} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <View style={[st.num, { backgroundColor: bg }]}><Text style={{ fontSize: 14, fontFamily: F[800], color: ink }}>{n}</Text></View>
                <View style={{ gap: 1 }}>
                  <Text style={{ fontSize: 14, fontFamily: F[800], color: t.ink }}>{a}</Text>
                  <Text style={{ fontSize: 12, fontFamily: F[600], color: t.muted }}>{b}</Text>
                </View>
              </View>
            ))}
          </Rise>
        )}

        {on.mood && (
          <Rise delay={next()} style={[st.card, st.moodRow, { backgroundColor: t.card, borderColor: t.line }]}>
            <Text style={{ fontSize: 14, fontFamily: F[800], color: t.ink }}>{mood === -1 ? 'Your mood' : 'Feeling ' + MOODS[mood].toLowerCase()}</Text>
            <View style={{ flexDirection: 'row', gap: 2 }} accessibilityRole="radiogroup" accessibilityLabel="How do you feel?">
              {MOODS.map((name, i) => (
                <MoodBtn key={name} i={i} name={name} on={mood === i} dim={mood !== -1 && mood !== i} onPress={() => dispatch({ type: 'mood', date: s.today, mood: i })} />
              ))}
            </View>
          </Rise>
        )}

        {on.skin && (
          <Rise delay={next()}>
            <Tap accessibilityRole="link" onPress={() => router.push('/skin')} style={[st.card, { backgroundColor: t.card, borderColor: t.line, padding: 16, gap: 10, overflow: 'hidden' }]}>
              <View style={[st.skinDeco, { backgroundColor: t.tintPeriod }]} />
              <View style={st.rowBetween}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <View style={[st.iconCircle30, { backgroundColor: t.card }]}><Icon name="skin" size={16} color={t.skinInk} /></View>
                  <Text style={[LABEL, { color: t.skinInk }]}>Skin forecast</Text>
                </View>
                <Icon name="chevR" size={16} color={t.skinInk} width={2} />
              </View>
              <Text style={{ fontFamily: F.serifItalic, fontSize: 34, lineHeight: 34, color: t.ink }}>{pc.skin.title}</Text>
              <Text style={{ fontSize: 13, fontFamily: F[600], color: t.muted, lineHeight: 18.2 }}>{pc.skin.text}</Text>
              <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
                {pc.skin.chips.map((c) => (
                  <Text key={c} style={[st.chip, { backgroundColor: t.tintPeriod, color: t.onTintPeriod }]}>{c}</Text>
                ))}
              </View>
            </Tap>
          </Rise>
        )}

        {rits.length > 0 && (
          <Rise delay={next()}>
            <View style={st.secHead}>
              <Text style={[st.serif26, { color: t.ink }]}>Your rituals <Text style={{ fontFamily: F.serifItalic }}>today</Text></Text>
              <Text style={{ fontSize: 13, fontFamily: F[700], color: t.muted }}>{rits.length === 1 ? '1 pick' : rits.length + ' picks'}</Text>
            </View>
            <View style={{ marginHorizontal: 16, flexDirection: 'row', gap: 10 }}>
              {rits.map(([key, label, [title, sub], bg, ink, href]) => (
                <Tap key={key} accessibilityRole="link" onPress={() => router.push(href)} style={[st.rit, { backgroundColor: bg }]}>
                  <View style={st.rowBetween}>
                    <Text style={[LABEL, { color: ink }]}>{label}</Text>
                    <Icon name={key} size={22} color={ink} />
                  </View>
                  <View style={{ gap: 2 }}>
                    <Text style={{ fontFamily: F.serifItalic, fontSize: 26, lineHeight: 27.3, color: ink }}>{title}</Text>
                    <Text style={{ fontSize: 12, fontFamily: F[700], color: ink }}>{sub}</Text>
                  </View>
                </Tap>
              ))}
            </View>
          </Rise>
        )}

        {on.habit && (
          <Rise delay={next()}>
            <Tap accessibilityRole="link" onPress={() => router.push('/habits')} style={[st.card, st.mini, { backgroundColor: t.card, borderColor: t.line }]}>
              <MiniHead icon="habit" tint={t.tintLut} title="Habits" right={`${hb.done.length} of ${hb.total}`} />
              <View style={[st.track, { backgroundColor: t.line }]}>
                <GrowX style={[st.fill, { width: `${hpct}%`, backgroundColor: t.phase.luteal }]} />
              </View>
              <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
                {s.habits.slice(0, 3).map((h) => isDone(h, s.habitLog, s.today, hb.gentle) ? (
                  <View key={h.id} style={[st.hChip, { backgroundColor: t.action }]}>
                    <Icon name="check" size={12} color={t.plusOnAction} width={3.2} />
                    <Text style={{ fontSize: 12, fontFamily: F[800], color: t.onAction }}>{titleOf(h, hb.gentle).split(' ')[0] === 'Drink' ? 'Water' : titleOf(h, hb.gentle).split(' ')[0]}</Text>
                  </View>
                ) : (
                  <View key={h.id} style={[st.hChip, { backgroundColor: t.bg, borderWidth: 1, borderColor: t.line, paddingVertical: 6 }]}>
                    <Text style={{ fontSize: 12, fontFamily: F[800], color: t.ink }}>{titleOf(h, hb.gentle).split(' ')[0] === 'Drink' ? 'Water' : titleOf(h, hb.gentle).split(' ')[0]}</Text>
                  </View>
                ))}
                {s.habits.length > 3 && (
                  <View style={[st.hChip, { backgroundColor: t.bg, borderWidth: 1, borderColor: t.line, paddingVertical: 6 }]}>
                    <Text style={{ fontSize: 12, fontFamily: F[800], color: t.ink }}>+{s.habits.length - 3}</Text>
                  </View>
                )}
              </View>
            </Tap>
          </Rise>
        )}

        {on.todo && (
          <Rise delay={next()}>
            <Tap accessibilityRole="link" onPress={() => router.push('/todos')} style={[st.card, st.mini, { backgroundColor: t.card, borderColor: t.line }]}>
              <MiniHead icon="todo" tint={t.tintFoll} title="Next up" right={nextUp.length ? `${nextUp.length} left` : 'All clear'} />
              {nextUp.slice(0, 2).map((x) => {
                const [bg, ink] = x.e === 'High' ? [t.tintFoll, t.onTintFoll] : x.e === 'Medium' ? [t.tintOv, t.onTintOv] : [t.tintLut, t.onTintLut];
                return (
                  <View key={x.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <View style={[st.box, { borderColor: t.check }]} />
                    <Text style={{ flexGrow: 1, flexShrink: 1, fontSize: 14, fontFamily: F[700], color: t.ink }}>{x.t}</Text>
                    <Text style={[st.tag, { backgroundColor: bg, color: ink }]}>{x.e} energy</Text>
                  </View>
                );
              })}
            </Tap>
          </Rise>
        )}

        {on.ins && (
          <Rise delay={next()}>
            <Tap accessibilityRole="link" onPress={() => router.push('/insights')} style={[st.ins, { backgroundColor: t.tintOv }]}>
              <View style={[st.iconCircle34, { backgroundColor: t.card }]}><Icon name="ins" size={18} color={t.onTintOv} /></View>
              <View style={{ gap: 2, flex: 1 }}>
                <Text style={[LABEL, { color: t.onTintOv }]}>Your pattern</Text>
                <Text style={{ fontSize: 14, fontFamily: F[700], lineHeight: 18.9, color: t.onTintOv }}>{energyPhase ? `High energy shows up most in your ${energyPhase} phase.` : 'Tap Energy on good days to find your pattern.'}</Text>
              </View>
            </Tap>
          </Rise>
        )}

        {sugs && sugs.length > 0 && (
          <Rise delay={next()} style={[st.suggest, { borderColor: t.dashed }]}>
            <Text style={{ fontFamily: F.serif, fontSize: 24, lineHeight: 25.2, color: t.ink }}>Make it <Text style={{ fontFamily: F.serifItalic }}>yours</Text></Text>
            <Text style={{ fontSize: 13, fontFamily: F[600], color: t.muted, lineHeight: 18.2 }}>Add only what helps. You can turn spaces off anytime and your data stays saved.</Text>
            <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
              {sugs.map((k: SpaceKey) => (
                <Tap key={k} accessibilityRole="link" onPress={() => router.push('/spaces')} style={[st.sugChip, { backgroundColor: t.card, borderColor: t.line }]}>
                  <Icon name="plus" size={14} color={t.ink} width={2.2} />
                  <Text style={{ fontSize: 13, fontFamily: F[800], color: t.ink }}>{TAB_LABEL[k]}</Text>
                </Tap>
              ))}
            </View>
          </Rise>
        )}
      </ScrollView>
    </View>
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

function MiniHead({ icon, tint, title, right }: { icon: 'habit' | 'todo'; tint: string; title: string; right: string }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <View style={[st.iconCircle34, { backgroundColor: tint }]}><Icon name={icon} size={18} color={t.ink} /></View>
      <Text style={{ flexGrow: 1, fontSize: 15, fontFamily: F[800], color: t.ink }}>{title}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
        <Text style={{ fontSize: 13, fontFamily: F[800], color: t.muted }}>{right}</Text>
        <Icon name="chevR" size={14} color={t.muted} width={2} />
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  header: { paddingHorizontal: 24, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  caption: { fontSize: 13, fontFamily: F[600] },
  greet: { fontSize: 28, fontFamily: F[700], letterSpacing: -0.56, lineHeight: 30.8 },
  greetName: { fontFamily: F.serifItalic, fontSize: 36, lineHeight: 39.6 },
  avatar: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  week: { marginTop: 18, marginHorizontal: 16, flexDirection: 'row' },
  weekCol: { flex: 1, alignItems: 'center', gap: 6 },
  bubble: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 5, height: 5, borderRadius: 3 },
  hero: { marginTop: 16, marginHorizontal: 16, borderRadius: 32, paddingTop: 22, paddingHorizontal: 22, paddingBottom: 20, overflow: 'hidden', gap: 14 },
  heroDeco: { position: 'absolute', right: -40, top: -40, width: 180, height: 180, borderRadius: 90 },
  moon: { position: 'absolute', right: 22, top: 18 },
  heroTitle: { fontFamily: F.serifItalic, fontSize: 44, lineHeight: 46.2 },
  bar: { flexDirection: 'row', gap: 3, alignItems: 'center', height: 18 },
  seg: { flex: 1, height: 8, borderRadius: 4, transformOrigin: 'bottom' },
  segToday: { flex: 1, height: 18, borderRadius: 5, transformOrigin: 'bottom' },
  logBtn: { alignSelf: 'flex-start', minHeight: 40, paddingLeft: 12, paddingRight: 16, borderRadius: 20, flexDirection: 'row', alignItems: 'center', gap: 6 },
  card: { marginTop: 12, marginHorizontal: 16, borderWidth: 1, borderRadius: 28 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  serif26: { fontFamily: F.serif, fontSize: 26, lineHeight: 26 },
  gotIt: { minHeight: 44, paddingHorizontal: 14, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  num: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  moodRow: { minHeight: 56, paddingLeft: 16, paddingRight: 6, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  moodBtn: { width: 42, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  skinDeco: { position: 'absolute', right: -36, top: -36, width: 130, height: 130, borderRadius: 65 },
  iconCircle30: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  iconCircle34: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  chip: { fontSize: 12, fontFamily: F[800], paddingVertical: 7, paddingHorizontal: 11, borderRadius: 12, overflow: 'hidden' },
  secHead: { paddingTop: 22, paddingHorizontal: 24, paddingBottom: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  rit: { minHeight: 128, borderRadius: 26, paddingVertical: 14, paddingHorizontal: 16, justifyContent: 'space-between' },
  mini: { borderRadius: 26, paddingVertical: 14, paddingHorizontal: 16, gap: 12 },
  track: { height: 8, borderRadius: 4, overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4 },
  hChip: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingVertical: 7, paddingHorizontal: 10, borderRadius: 12 },
  box: { width: 20, height: 20, borderRadius: 10, borderWidth: 1.5 },
  tag: { fontSize: 11, fontFamily: F[800], paddingVertical: 4, paddingHorizontal: 8, borderRadius: 9, overflow: 'hidden' },
  ins: { marginTop: 12, marginHorizontal: 16, borderRadius: 26, paddingVertical: 14, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 12 },
  suggest: { marginTop: 12, marginHorizontal: 16, borderWidth: 1.5, borderStyle: 'dashed', borderRadius: 26, padding: 16, gap: 10 },
  sugChip: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 40, paddingHorizontal: 14, borderRadius: 20, borderWidth: 1 },
});
