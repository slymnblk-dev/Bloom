// Today → Habits: option A "Habit cards" (board G2Habits / HgAWeek / HgAMonth).
// Week grid by default, Month on the switch. Tap a square to tick that day.
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { F, useTheme } from '@/theme/theme';
import { useStore } from '@/state/store';
import { cycleInfo } from '@/lib/cycle';
import { ISODate, MONTHS, WEEKDAYS, parts } from '@/lib/dates';
import { FLAME, HABIT_PATH, Habit, goalOf, isDefaultHabit, isDone, isGentle, monthCells, streak, titleOf, weekOf } from '@/lib/habits';
import { PHASE_SHORT } from '@/lib/content';
import { gentleOn } from '@/lib/lifeStage';
import { Text } from '@/ui/Text';
import { Tap } from '@/ui/motion';
import { Icon, PathIcon } from '@/ui/Icon';
import { useTints } from './parts';
import { useHabitsToday } from '../Spaces';

/** Soft mid-tone per habit colour for done days (same in light and dark). */
const ACC = { lut: '#A98BE0', foll: '#F2A98A', ov: '#E9C45A', period: '#F48FB0' } as const;
const SER = { fontFamily: F.serif };

export function HabitsGrid() {
  const t = useTheme();
  const tints = useTints();
  const { s } = useStore();
  const [month, setMonth] = useState(false);
  const { gentle, done, total } = useHabitsToday();
  const phase = cycleInfo(s.cycle, s.today)?.phase;
  const pct = total ? Math.round((done.length / total) * 100) : 0;
  const week = weekOf(s.today);
  const a = parts(week[0]), b = parts(week[6]);
  const range = a.m === b.m ? `${a.d} – ${b.d} ${MONTHS[b.m].slice(0, 3)}` : `${a.d} ${MONTHS[a.m].slice(0, 3)} – ${b.d} ${MONTHS[b.m].slice(0, 3)}`;
  return (
    <>
      <View style={[g.hero, { backgroundColor: tints.lut.bg }]}>
        <View style={[g.deco, { backgroundColor: tints.lut.deco }]} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <Text style={{ fontFamily: F.serifItalic, fontSize: 34, lineHeight: 34, color: tints.lut.ink }}>{`${done.length} of ${total} done`}</Text>
          {gentle && phase && <Text style={{ fontSize: 13, fontFamily: F[800], color: tints.lut.ink }}>{`${PHASE_SHORT[phase]} · gentle`}</Text>}
        </View>
        <View style={[g.track, { backgroundColor: t.card }]}><View style={[g.fill, { width: `${pct}%`, backgroundColor: tints.lut.ink }]} /></View>
      </View>

      <View style={g.bar}>
        <View accessibilityRole="tablist" style={[g.seg, { backgroundColor: t.card, borderColor: t.line }]}>
          {(['Week', 'Month'] as const).map((l, k) => {
            const on = month === (k === 1);
            return (
              <Tap key={l} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => setMonth(k === 1)} style={[g.segBtn, on && { backgroundColor: t.ink }]}>
                <Text style={{ fontSize: 13, fontFamily: F[800], color: on ? t.bg : t.ink }}>{l}</Text>
              </Tap>
            );
          })}
        </View>
        <Text style={[SER, { flex: 1, fontSize: 20, lineHeight: 24, color: t.ink, textAlign: 'right' }]}>{month ? MONTHS[parts(s.today).m] : range}</Text>
        <Tap accessibilityRole="link" accessibilityLabel="Edit habits" onPress={() => router.push('/habits')} style={[g.more, { backgroundColor: t.card, borderColor: t.line }]}>
          <PathIcon d="M5 12h.01M12 12h.01M19 12h.01" size={18} color={t.ink} width={2.6} />
        </Tap>
      </View>

      {!month && (
        <View style={g.letters}>
          {week.map((d) => <Text key={d} style={{ width: 34, textAlign: 'center', fontSize: 11, fontFamily: F[800], color: d === s.today ? t.ink : t.muted }}>{WEEKDAYS[parts(d).wd][0]}</Text>)}
        </View>
      )}
      <View style={g.list}>
        {s.habits.map((h) => <HabitCard key={h.id} h={h} days={month ? monthCells(s.today) : week} month={month} />)}
        <Tap accessibilityRole="link" onPress={() => router.push('/habits')} style={[g.add, { borderColor: t.check }]}>
          <Icon name="plus" size={16} color={t.muted} width={2.2} />
          <Text style={{ fontSize: 14, fontFamily: F[800], color: t.muted }}>Add or edit habits</Text>
        </Tap>
      </View>
    </>
  );
}

function HabitCard({ h, days, month }: { h: Habit; days: (ISODate | null)[]; month: boolean }) {
  const t = useTheme();
  const tints = useTints();
  const { s } = useStore();
  const tn = { lut: tints.lut, foll: tints.move, ov: tints.eat, period: tints.skin }[h.tint];
  const gentle = isGentle(gentleOn(s), s.cycle, s.today);
  const goal = goalOf(h, gentle);
  const v = s.habitLog[s.today]?.[h.id] ?? 0;
  const n = streak(h, s.habitLog, s.today, gentleOn(s), s.cycle);
  const count = goal > 1 && v < goal ? ` · ${v}/${goal}` : '';
  const size = month ? 30 : 34;
  const rows: (ISODate | null)[][] = [];
  for (let i = 0; i < days.length; i += 7) rows.push(days.slice(i, i + 7));
  return (
    <View style={[g.card, { backgroundColor: t.card, borderColor: t.line }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <View style={[g.ic, { backgroundColor: tn.bg }]}><PathIcon d={HABIT_PATH[h.icon]} size={18} color={tn.chip} /></View>
        <View style={{ flex: 1, gap: 1 }}>
          <Text raw={!isDefaultHabit(h)} style={{ fontSize: 15, lineHeight: 18, fontFamily: F[800], color: t.ink }}>{titleOf(h, gentle)}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <PathIcon d={FLAME} size={12} color="#E07A4F" width={2} />
            <Text style={{ fontSize: 12, fontFamily: F[700], color: t.muted }}>{`${n ? `${n}-day streak` : 'New · start today'}${count}`}</Text>
          </View>
        </View>
      </View>
      <View style={{ gap: month ? 6 : 0 }}>
        {rows.map((r, i) => (
          <View key={i} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            {r.map((d, j) => (d ? <Cell key={d} h={h} day={d} size={size} radius={month ? 9 : 11} /> : <View key={`e${j}`} style={{ width: size, height: size }} />))}
          </View>
        ))}
      </View>
    </View>
  );
}

function Cell({ h, day, size, radius }: { h: Habit; day: ISODate; size: number; radius: number }) {
  const t = useTheme();
  const { s, dispatch } = useStore();
  const future = day > s.today;
  const isToday = day === s.today;
  const gentle = isGentle(gentleOn(s), s.cycle, day);
  const goal = goalOf(h, gentle);
  const v = s.habitLog[day]?.[h.id] ?? 0;
  const on = !future && isDone(h, s.habitLog, day, gentle);
  const p = parts(day);
  // Today on a counted habit (water): each tap adds one; when full, a tap takes one back.
  const tap = () => dispatch({ type: 'habit', id: h.id, date: day, value: isToday && goal > 1 ? (on ? goal - 1 : v + 1) : on ? 0 : goal });
  const look = future ? { borderWidth: 1.5, borderStyle: 'dashed' as const, borderColor: t.line } : { backgroundColor: on ? ACC[h.tint] : t.line };
  const ring = isToday ? { boxShadow: `0 0 0 2px ${t.card}, 0 0 0 3.5px ${t.ink}` } : null;
  return (
    <Tap accessibilityRole="checkbox" accessibilityState={{ checked: on, disabled: future }} disabled={future}
      accessibilityLabel={`${titleOf(h, isGentle(gentleOn(s), s.cycle, s.today))}, ${WEEKDAYS[p.wd]} ${p.d} ${MONTHS[p.m]}`}
      onPress={tap} style={[{ width: size, height: size, borderRadius: radius, alignItems: 'center', justifyContent: 'center' }, look, ring]}>
      {isToday && on && <Icon name="check" size={Math.floor(size / 2)} color="#2B1B26" width={3} />}
    </Tap>
  );
}

const g = StyleSheet.create({
  hero: { marginTop: 16, marginHorizontal: 16, borderRadius: 28, paddingVertical: 18, paddingHorizontal: 20, overflow: 'hidden', gap: 10 },
  deco: { position: 'absolute', right: -40, top: -50, width: 150, height: 150, borderRadius: 75 },
  track: { height: 8, borderRadius: 4, overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4 },
  bar: { marginTop: 16, marginHorizontal: 16, marginBottom: 10, flexDirection: 'row', alignItems: 'center', gap: 10 },
  seg: { width: 150, flexDirection: 'row', padding: 3, gap: 2, borderRadius: 21, borderWidth: 1 },
  segBtn: { flex: 1, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  more: { width: 36, height: 36, borderRadius: 18, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  letters: { marginHorizontal: 30, marginBottom: 6, flexDirection: 'row', justifyContent: 'space-between' },
  list: { marginHorizontal: 16, gap: 10 },
  card: { borderWidth: 1, borderRadius: 26, padding: 14, gap: 12 },
  ic: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  add: { minHeight: 52, borderRadius: 22, borderWidth: 1.5, borderStyle: 'dashed', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
});
