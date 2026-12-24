// Today (boards G2Cycle, G2Skin, G2Move, G2Eat, G2Habits, G2Todos):
// pick one area at a time.
import React, { useEffect, useRef, useState } from 'react';
import { LayoutChangeEvent, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '@/ui/Text';
import { F, useTheme } from '@/theme/theme';
import { useStore } from '@/state/store';
import { longDay } from '@/lib/dates';
import { initial } from '@/lib/name';
import { AREA_LABEL, Area, areaList } from '@/lib/areas';
import { Icon, IconName } from '@/ui/Icon';
import { Rise, Tap } from '@/ui/motion';
import { CycleArea } from './today/CycleArea';
import { EatArea, HabitsArea, MoveArea, SkinArea, TodosArea } from './today/OtherAreas';
import { useTints } from './today/parts';

const ICON: Record<Area, IconName> = { cycle: 'today', skin: 'sparkle', move: 'work', eat: 'food', habit: 'habit', todo: 'todo' };
const VIEW: Record<Area, () => React.JSX.Element> = { cycle: CycleArea, skin: SkinArea, move: MoveArea, eat: EatArea, habit: HabitsArea, todo: TodosArea };

export default function Today() {
  const t = useTheme();
  const { s } = useStore();
  const insets = useSafeAreaInsets();
  const areas = areaList(s.spaces);
  const [picked, setPicked] = useState<Area>('cycle');
  const area = areas.includes(picked) ? picked : 'cycle'; // a space she turned off falls back to Cycle
  const Body = VIEW[area];
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
        <Rise delay={0} style={[st.header, { paddingTop: Math.max(54, insets.top + 10) }]}>
          <View style={{ gap: 2, flex: 1 }}>
            <Text style={[st.caption, { color: t.muted }]}>{longDay(s.today)}</Text>
            <Text numberOfLines={2} style={[st.greet, { color: t.ink }]}>
              {s.name.trim() ? 'Hello, ' : 'Hello '}<Text raw={!!s.name.trim()} style={st.greetName}>{s.name.trim() || 'there'}</Text>
            </Text>
          </View>
          <Tap accessibilityRole="link" accessibilityLabel="Me: profile and settings" onPress={() => router.push('/profile')} style={[st.avatar, { backgroundColor: t.tintLut }]}>
            <Text style={{ fontSize: 16, fontFamily: F[800], color: t.onTintLut }}>{initial(s.name)}</Text>
          </Tap>
        </Rise>
        <Rise delay={50}>
          <AreaChips areas={areas} active={area} onPick={setPicked} />
        </Rise>
        <Rise key={area} delay={100}>
          <Body />
        </Rise>
      </ScrollView>
    </View>
  );
}

function AreaChips({ areas, active, onPick }: { areas: Area[]; active: Area; onPick: (a: Area) => void }) {
  const t = useTheme();
  const tints = useTints();
  const ref = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const xs = useRef<Record<string, [number, number]>>({});
  const [w, setW] = useState(0);
  const tint: Record<Area, { bg: string; chip: string }> = { cycle: tints.lut, skin: tints.skin, move: tints.move, eat: tints.eat, habit: tints.lut, todo: tints.move };
  // Keep the picked chip fully in view.
  useEffect(() => {
    const p = xs.current[active];
    if (!p || !w) return;
    const [x, cw] = p;
    if (x + cw + 16 > w) ref.current?.scrollTo({ x: x + cw + 16 - w, animated: true });
    else if (x < 16) ref.current?.scrollTo({ x: 0, animated: true });
  }, [active, w]);
  return (
    <ScrollView ref={ref} horizontal showsHorizontalScrollIndicator={false} onLayout={(e: LayoutChangeEvent) => setW(e.nativeEvent.layout.width)}
      style={{ marginTop: 22, flexGrow: 0 }} contentContainerStyle={st.chips} accessibilityRole="tablist" accessibilityLabel="Show one area">
      {areas.map((k) => {
        const on = k === active;
        return (
          <Tap key={k} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => onPick(k)}
            onLayout={(e: LayoutChangeEvent) => { xs.current[k] = [e.nativeEvent.layout.x, e.nativeEvent.layout.width]; }}
            style={[st.chip, on ? { backgroundColor: t.ink, borderColor: t.ink } : { backgroundColor: t.card, borderColor: t.line }]}>
            <View style={[st.dot, { backgroundColor: tint[k].bg }]}><Icon name={ICON[k]} size={15} color={tint[k].chip} width={2} /></View>
            <Text style={{ fontSize: 14, fontFamily: F[800], color: on ? t.bg : t.ink }}>{AREA_LABEL[k]}</Text>
          </Tap>
        );
      })}
    </ScrollView>
  );
}

const st = StyleSheet.create({
  header: { paddingHorizontal: 24, gap: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  caption: { fontSize: 13, fontFamily: F[600] },
  greet: { fontSize: 28, fontFamily: F[700], letterSpacing: -0.56, lineHeight: 30.8 },
  greetName: { fontFamily: F.serifItalic, fontSize: 36, lineHeight: 39.6 },
  avatar: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  chips: { paddingHorizontal: 16, gap: 8 },
  chip: { minHeight: 44, paddingLeft: 9, paddingRight: 14, borderRadius: 22, borderWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
});
