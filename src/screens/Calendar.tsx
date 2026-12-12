// Calendar: matches prototype boards Calendar / CalendarDark.
import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Text, TextInput } from '@/ui/Text';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { F, useTheme } from '@/theme/theme';
import { Track, emptyLog, useStore } from '@/state/store';
import { cycleInfo, dayMark, periodStartCovering } from '@/lib/cycle';
import { stageRules } from '@/lib/lifeStage';
import { MONTHS, daysInMonth, monthKey, parts, weekdayMon } from '@/lib/dates';
import { PHASE_SHORT, periodChip } from '@/lib/content';
import { Icon, IconName } from '@/ui/Icon';
import { Rise, Tap } from '@/ui/motion';

const TRACKS: [Track, IconName][] = [['Flow', 'skin'], ['Mood', 'mood'], ['Energy', 'energy'], ['Symptoms', 'symptoms']];

export default function Calendar() {
  const t = useTheme();
  const { s, dispatch } = useStore();
  const insets = useSafeAreaInsets();
  const tp = parts(s.today);
  const [ym, setYm] = useState({ y: tp.y, m: tp.m });
  const [sel, setSel] = useState(s.today);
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
  const selLabel = sel === s.today ? 'today' : `on ${MONTHS[sp.m].slice(0, 3)} ${sp.d}`;

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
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

        <Rise delay={50} style={st.chips}>
          {info && <Text style={[st.chip, { color: t.onTintLut, backgroundColor: t.tintLut }]}>{rules.phases ? `${PHASE_SHORT[info.phase]} · day ${info.day}` : `Day ${info.day}`}</Text>}
          {info && <Text style={[st.chip, { color: t.onTintPeriod, backgroundColor: t.tintPeriod }]}>{periodChip(info, opt)}</Text>}
          <Tap accessibilityRole="link" onPress={() => router.push('/log')} style={[st.periodBtn, { backgroundColor: t.action }]}>
            <Icon name="plus" size={12} color={t.plusOnAction} width={3} join={false} />
            <Text style={{ fontSize: 13, fontFamily: F[800], color: t.onAction }}>Period</Text>
          </Tap>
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
          <Text style={{ fontFamily: F.serif, fontSize: 26, lineHeight: 26, color: t.ink }}>
            How do you feel <Text style={{ fontFamily: F.serifItalic }}>{selLabel}</Text>?
          </Text>
          <View style={{ flexDirection: 'row', gap: 8, opacity: future ? 0.45 : 1 }}>
            {TRACKS.map(([k, icon]) => {
              const on = log.tracked[k];
              return (
                <Tap key={k} disabled={future} accessibilityRole="button" accessibilityState={{ selected: on, disabled: future }} onPress={() => dispatch({ type: 'track', date: sel, key: k })}
                  style={[st.tile, on ? { backgroundColor: t.action } : { backgroundColor: t.card, borderWidth: 1, borderColor: t.panelLine }]}>
                  <Icon name={icon} size={22} color={on ? t.onAction : t.ink} />
                  <Text style={{ fontSize: 12, fontFamily: F[800], color: on ? t.onAction : t.ink }}>{k}</Text>
                </Tap>
              );
            })}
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
          {!future && (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              <Tap accessibilityRole="link" accessibilityLabel={`Log period on ${MONTHS[sp.m]} ${sp.d}`} onPress={() => router.push({ pathname: '/log', params: { date: sel } })} style={[st.act, { backgroundColor: t.action }]}>
                <Icon name="plus" size={14} color={t.plusOnAction} width={2.6} />
                <Text style={{ fontSize: 13, fontFamily: F[800], color: t.onAction }}>{covering ? 'Edit period' : 'Log period'}</Text>
              </Tap>
              {covering && (
                <Tap accessibilityRole="button" onPress={() => { if (confirm) { dispatch({ type: 'removePeriod', start: covering }); setConfirm(false); } else setConfirm(true); }}
                  style={[st.act, { backgroundColor: t.card, borderWidth: 1, borderColor: t.panelLine }]}>
                  <Text style={{ fontSize: 13, fontFamily: F[800], color: t.danger }}>{confirm ? 'Tap again to remove' : 'Remove this period'}</Text>
                </Tap>
              )}
            </View>
          )}
        </Rise>
      </ScrollView>
    </View>
  );
}

const st = StyleSheet.create({
  head: { paddingHorizontal: 24, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  round: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  chips: { paddingTop: 14, paddingHorizontal: 24, flexDirection: 'row', gap: 8 },
  chip: { fontSize: 13, fontFamily: F[700], paddingVertical: 7, paddingHorizontal: 12, borderRadius: 14, overflow: 'hidden' },
  periodBtn: { paddingVertical: 7, paddingHorizontal: 12, borderRadius: 14, flexDirection: 'row', alignItems: 'center', gap: 4 },
  calCard: { marginTop: 16, marginHorizontal: 16, borderWidth: 1, borderRadius: 28, paddingTop: 14, paddingHorizontal: 10, paddingBottom: 10 },
  row7: { flexDirection: 'row' },
  cell: { flex: 1 },
  day: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  legend: { flexDirection: 'row', justifyContent: 'center', gap: 16, paddingTop: 8 },
  logCard: { marginTop: 14, marginHorizontal: 16, borderRadius: 28, paddingTop: 18, paddingHorizontal: 16, paddingBottom: 16, gap: 14 },
  tile: { flex: 1, minHeight: 78, borderRadius: 20, alignItems: 'center', justifyContent: 'center', gap: 6 },
  act: { minHeight: 40, paddingHorizontal: 14, borderRadius: 20, flexDirection: 'row', alignItems: 'center', gap: 6 },
  input: { minHeight: 46, borderRadius: 16, borderWidth: 1, paddingHorizontal: 14, fontSize: 14, fontFamily: F[500] },
});
