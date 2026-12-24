// Calendar: matches prototype boards Calendar / CalendarDark (simplified:
// month + one card for the picked day).
import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Text, TextInput } from '@/ui/Text';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { F, useTheme } from '@/theme/theme';
import { emptyLog, useStore } from '@/state/store';
import { cycleInfo, dayMark, periodStartCovering } from '@/lib/cycle';
import { stageRules } from '@/lib/lifeStage';
import { MONTHS, daysInMonth, diffDays, monthKey, parts, shortDay, weekdayMon } from '@/lib/dates';
import { phaseOnDate } from '@/lib/phaseOnDate';
import { PHASE_SHORT, periodChip } from '@/lib/content';
import { Icon, IconName } from '@/ui/Icon';
import { Rise, Tap } from '@/ui/motion';
import { habitsOn, mealOn, moveOn } from '@/lib/daySummary';
import { pickDay } from '@/state/useDay';
import { ActivitySheet } from '@/ui/ActivitySheet';
import { useUndo } from '@/ui/Undo';
import { getLang } from '@/i18n';

export default function Calendar() {
  const t = useTheme();
  const { s, dispatch } = useStore();
  const insets = useSafeAreaInsets();
  // Coming back from editing a past day reopens that day.
  const { day } = useLocalSearchParams<{ day?: string }>();
  const start = pickDay(day, s.today);
  const tp = parts(start);
  const [ym, setYm] = useState({ y: tp.y, m: tp.m });
  const [sel, setSel] = useState(start);
  const [activity, setActivity] = useState(false);
  const undo = useUndo();
  // Already open (tab kept alive): follow a new ?day= too.
  useEffect(() => {
    if (!day) return;
    const d = pickDay(day, s.today), p = parts(d);
    setSel(d); setYm({ y: p.y, m: p.m });
  }, [day, s.today]);
  const info = cycleInfo(s.cycle, s.today);
  const log = s.logs[sel] ?? emptyLog();
  const future = sel > s.today;
  const rules = stageRules(s.lifeStage);
  const opt = { irregular: s.irregular, stage: s.lifeStage };
  const covering = periodStartCovering(s.cycle, sel);
  const [confirm, setConfirm] = useState(false);

  const first = monthKey(ym.y, ym.m);
  const lead = weekdayMon(first);
  const len = daysInMonth(ym.y, ym.m);
  const cells: (string | null)[] = [...Array(lead).fill(null), ...Array.from({ length: len }, (_, i) => `${first.slice(0, 8)}${String(i + 1).padStart(2, '0')}`)];
  while (cells.length % 7) cells.push(null);

  const shift = (n: number) => setYm(({ y, m }) => ({ y: m + n < 0 ? y - 1 : m + n > 11 ? y + 1 : y, m: (m + n + 12) % 12 }));
  const sp = parts(sel);
  // Selected day card: "Wed, 9 December" + where she is in her cycle that day.
  const sd = shortDay(sel);
  const cut = sd.lastIndexOf(' ') + 1;
  const [dayA, dayB] = [sd.slice(0, cut), sd.slice(cut)];
  const lower = (x: string) => x.charAt(0).toLowerCase() + x.slice(1);
  const ph = sel <= s.today ? phaseOnDate(s.cycle, sel) : null;
  const dayN = ph ? diffDays([...s.cycle.periodStarts].sort().filter((x) => x <= sel).pop()!, sel) + 1 : 0;
  const mark = future ? dayMark(s.cycle, sel, s.today, rules) : null;
  const daySub = sel === s.today && info
    ? `${rules.phases ? `${PHASE_SHORT[info.phase]} · day ${info.day}` : `Day ${info.day}`} · ${lower(periodChip(info, opt))}`
    : ph ? (rules.phases ? `${PHASE_SHORT[ph]} · day ${dayN}` : `Day ${dayN}`)
    : mark === 'predicted' ? 'Period expected' : mark === 'fertile' ? 'Fertile window' : future ? 'Coming up' : '';

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      {/* The note is near the bottom: keep it above the keyboard. */}
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <Rise delay={0} style={[st.head, { paddingTop: Math.max(54, insets.top + 10) }]}>
          <Text style={{ fontFamily: F.serifItalic, fontSize: 42, lineHeight: 42, color: t.ink }}>
            {MONTHS[ym.m]} <Text style={{ fontFamily: F[700], fontSize: 15, lineHeight: 15, color: t.muted }}>{ym.y}</Text>
          </Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Tap accessibilityRole="button" accessibilityLabel="Previous month" onPress={() => shift(-1)} style={[st.round, { borderColor: t.line, backgroundColor: t.card }]}>
              <Icon name="chevL" size={18} color={t.ink} width={2} join={false} />
            </Tap>
            <Tap accessibilityRole="button" accessibilityLabel="Next month" onPress={() => shift(1)} style={[st.round, { borderColor: t.line, backgroundColor: t.card }]}>
              <Icon name="chevR" size={18} color={t.ink} width={2} join={false} />
            </Tap>
          </View>
        </Rise>

        <Rise delay={100} style={[st.calCard, { backgroundColor: t.card, borderColor: t.line, boxShadow: `0 12px 32px ${t.shadowSoft}` }]}>
          <View style={[st.row7, { paddingBottom: 6 }]}>
            {'MTWTFSS'.split('').map((w, i) => (
              <Text key={i} style={[st.cell, { fontSize: 12, fontFamily: F[700], color: t.muted, textAlign: 'center' }]}>{w}</Text>
            ))}
          </View>
          <View style={{ rowGap: 2 }}>
            {Array.from({ length: cells.length / 7 }, (_, r) => (
              <View key={r} style={st.row7}>
                {cells.slice(r * 7, r * 7 + 7).map((date, i) => {
                  if (!date) return <View key={i} style={[st.cell, { minHeight: 42 }]} />;
                  const mark = dayMark(s.cycle, date, s.today, rules);
                  const isToday = date === s.today;
                  let bg = 'transparent', color = t.ink, weight: 600 | 800 = 600, border: object = {};
                  if (mark === 'period') { bg = t.periodStrong; color = t.onPeriodStrong; weight = 800; }
                  else if (mark === 'fertile') { bg = t.tintOv; color = t.onTintOv; weight = 800; }
                  else if (mark === 'predicted') { bg = t.tintPeriod; color = t.predictedInk; weight = 800; border = { borderWidth: 1.5, borderStyle: 'dashed', borderColor: t.predictedBorder }; }
                  if (isToday) { bg = t.action; color = t.onAction; weight = 800; border = {}; }
                  if (date === sel && !isToday) border = { borderWidth: 2, borderStyle: 'solid', borderColor: t.selectRing };
                  const d = parts(date).d;
                  return (
                    <View key={i} style={[st.cell, { minHeight: 42, alignItems: 'center', justifyContent: 'center' }]}>
                      <Tap accessibilityRole="button" accessibilityLabel={`${MONTHS[ym.m]} ${d}`} accessibilityState={{ selected: date === sel }} onPress={() => { setSel(date); setConfirm(false); }} style={[st.day, { backgroundColor: bg }, border]}>
                        <Text style={{ fontSize: 14, fontFamily: F[weight], color }}>{d}</Text>
                      </Tap>
                    </View>
                  );
                })}
              </View>
            ))}
          </View>
          <View style={st.legend}>
            {([['Period', t.legendPeriod], ...(rules.fertile ? [['Fertile', t.legendFertile]] : []), ['Today', t.action]] as [string, string][]).map(([l, c]) => (
              <View key={l} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: c }} />
                <Text style={{ fontSize: 12, fontFamily: F[700], color: t.muted }}>{l}</Text>
              </View>
            ))}
          </View>
        </Rise>

        <Rise delay={150} style={[st.logCard, { backgroundColor: t.panel }]}>
          <View style={st.dayHead}>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={{ fontFamily: F.serif, fontSize: 26, lineHeight: 26, color: t.ink }}>
                {dayA}<Text style={{ fontFamily: F.serifItalic }}>{dayB}</Text>
              </Text>
              {!!daySub && <Text style={{ fontSize: 13, fontFamily: F[700], color: t.panelLabel }}>{daySub}</Text>}
            </View>
            {!future && (
              <Tap accessibilityRole="link" accessibilityLabel={`Log ${MONTHS[sp.m]} ${sp.d}`} onPress={() => router.push(sel === s.today ? '/log' : { pathname: '/log', params: { date: sel } })} style={[st.logBtn, { backgroundColor: t.action }]}>
                <Icon name="plus" size={16} color={t.plusOnAction} width={2.4} />
                <Text style={{ fontSize: 14, fontFamily: F[800], color: t.onAction }}>Log</Text>
              </Tap>
            )}
          </View>
          <View style={{ gap: 6 }}>
            <Text style={{ fontSize: 12, fontFamily: F[700], color: t.panelLabel }}>Note</Text>
            <TextInput
              editable={!future}
              value={log.note}
              onChangeText={(note) => dispatch({ type: 'note', date: sel, note })}
              placeholder={future ? 'You can add notes once the day comes' : 'Anything on your mind?'}
              placeholderTextColor={t.muted}
              accessibilityLabel="Note"
              style={[st.input, { borderColor: t.panelLine, backgroundColor: t.card, color: t.ink }]}
            />
          </View>
          {covering && !future && (
            <Tap accessibilityRole="button" onPress={() => {
              if (!confirm) return setConfirm(true);
              const before = s.cycle;
              dispatch({ type: 'removePeriod', start: covering }); setConfirm(false);
              undo.show('Period removed', () => dispatch({ type: 'restoreCycle', cycle: before }));
            }}
              style={[st.act, { alignSelf: 'flex-start', backgroundColor: t.card, borderWidth: 1, borderColor: t.panelLine }]}>
              <Text style={{ fontSize: 13, fontFamily: F[800], color: t.danger }}>{confirm ? 'Tap again to remove' : 'Remove this period'}</Text>
            </Tap>
          )}
          {!future && <ThatDay day={sel} onMove={() => setActivity(true)} />}
        </Rise>
      </ScrollView>
      </KeyboardAvoidingView>
      {activity && <ActivitySheet day={sel} onClose={() => setActivity(false)} />}
    </View>
  );
}

/** Habits, skin, food and movement for the picked day: tap one to fill in or fix that day. */
function ThatDay({ day, onMove }: { day: string; onMove: () => void }) {
  const t = useTheme();
  const { s } = useStore();
  const isToday = day === s.today;
  const narrow = useWindowDimensions().width < (getLang() === 'de' ? 385 : 350); // one tile per row, so nothing is cut off
  const open = (pathname: '/habits' | '/skin-diary' | '/food') => router.push(isToday ? pathname : { pathname, params: { date: day } });
  const h = habitsOn(s, day), mv = moveOn(s, day), f = mealOn(s, day);
  const tiles: [string, string, IconName, string, string, () => void][] = [];
  if (s.spaces.habit) tiles.push(['Habits', `${h.done} of ${h.total} done`, 'habit', t.tintLut, t.onTintLut, () => open('/habits')]);
  if (s.spaces.skin) tiles.push(['Skin', s.skin[day] ? 'Logged' : 'Not logged', 'skin', t.tintPeriod, t.onTintPeriod, () => open('/skin-diary')]);
  if (s.spaces.food) tiles.push(['Food', `${f.done} of ${f.total} tried`, 'food', t.tintOv, t.onTintOv, () => open('/food')]);
  if (s.spaces.work) tiles.push(['Move', mv.count ? `${mv.min} min` : 'Nothing yet', 'work', t.tintFoll, t.onTintFoll, onMove]);
  if (!tiles.length) return null;
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ fontSize: 12, fontFamily: F[700], color: t.panelLabel }}>{isToday ? 'Today' : 'That day'}</Text>
      <View style={st.tiles}>
        {tiles.map(([title, sub, icon, bg, ink, fn]) => (
          <Tap key={title} accessibilityRole="button" accessibilityLabel={`${title}, ${sub}`} onPress={fn} style={[st.tile, narrow && { flexBasis: '100%' }, { backgroundColor: t.card, borderColor: t.panelLine }]}>
            <View style={[st.tIcon, { backgroundColor: bg }]}><Icon name={icon} size={16} color={ink} /></View>
            <View style={{ flex: 1, gap: 1 }}>
              <Text style={{ fontSize: 14, fontFamily: F[800], color: t.ink }}>{title}</Text>
              <Text numberOfLines={1} style={{ fontSize: 12, fontFamily: F[700], color: t.muted }}>{sub}</Text>
            </View>
          </Tap>
        ))}
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tile: { flexBasis: '45%', flexGrow: 1, minHeight: 58, borderRadius: 18, borderWidth: 1, paddingVertical: 10, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', gap: 10 },
  tIcon: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  head: { paddingHorizontal: 24, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  round: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  calCard: { marginTop: 16, marginHorizontal: 16, borderWidth: 1, borderRadius: 28, paddingTop: 14, paddingHorizontal: 10, paddingBottom: 10 },
  row7: { flexDirection: 'row' },
  cell: { flex: 1 },
  day: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  legend: { flexDirection: 'row', justifyContent: 'center', gap: 16, paddingTop: 8 },
  logCard: { marginTop: 14, marginHorizontal: 16, borderRadius: 28, paddingTop: 18, paddingHorizontal: 16, paddingBottom: 16, gap: 14 },
  dayHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  logBtn: { minHeight: 44, paddingLeft: 12, paddingRight: 16, borderRadius: 22, flexDirection: 'row', alignItems: 'center', gap: 6 },
  act: { minHeight: 40, paddingHorizontal: 14, borderRadius: 20, flexDirection: 'row', alignItems: 'center', gap: 6 },
  input: { minHeight: 46, borderRadius: 16, borderWidth: 1, paddingHorizontal: 14, fontSize: 14, fontFamily: F[500] },
});
