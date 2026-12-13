// Shared pieces of the Today areas (match the G prototype boards).
import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Text } from '@/ui/Text';
import { F, useTheme } from '@/theme/theme';
import { Icon, IconName, PathIcon } from '@/ui/Icon';
import { Tap } from '@/ui/motion';

export const LABEL = { fontSize: 12, fontFamily: F[800], letterSpacing: 0.96, textTransform: 'uppercase' } as const;

/** The four area colour sets, from the theme. */
export function useTints() {
  const t = useTheme();
  return {
    lut: { bg: t.tintLut, deco: t.hero.luteal.deco, ink: t.hero.luteal.tit, chip: t.onTintLut },
    skin: { bg: t.tintPeriod, deco: t.hero.period.deco, ink: t.onTintPeriod, chip: t.onTintPeriod },
    move: { bg: t.tintFoll, deco: t.hero.follicular.deco, ink: t.onTintFoll, chip: t.onTintFoll },
    eat: { bg: t.tintOv, deco: t.hero.ovulation.deco, ink: t.onTintOv, chip: t.onTintOv },
  };
}
export type Tint = ReturnType<typeof useTints>['lut'];

/** Big pastel card at the top of an area. */
export function AreaHero({ tint, label, title, line, children, deco = 160, decoAt = -40 }: { tint: Tint; label: string; title: string; line?: string; children?: React.ReactNode; deco?: number; decoAt?: number }) {
  return (
    <View style={[st.hero, { backgroundColor: tint.bg }]}>
      <View style={{ position: 'absolute', right: decoAt, top: decoAt, width: deco, height: deco, borderRadius: deco / 2, backgroundColor: tint.deco }} />
      <Text style={[LABEL, { color: tint.ink }]}>{label}</Text>
      <Text style={[st.heroTitle, { color: tint.ink }]}>{title}</Text>
      {!!line && <Text style={{ fontSize: 14, fontFamily: F[600], lineHeight: 19.6, color: tint.ink }}>{line}</Text>}
      {children}
    </View>
  );
}

/** "Tonight's steps · 1 / 4 done" style heading. */
export function SectionHead({ a, b, right }: { a: string; b: string; right: string }) {
  const t = useTheme();
  return (
    <View style={st.secHead}>
      <Text style={{ fontFamily: F.serif, fontSize: 26, lineHeight: 26, color: t.ink }}>{a}<Text style={{ fontFamily: F.serifItalic }}>{b}</Text></Text>
      <Text style={{ fontSize: 13, fontFamily: F[700], color: t.muted }}>{right}</Text>
    </View>
  );
}

/** Round tick box. */
export function Tick({ on, fill, mark }: { on: boolean; fill: string; mark: string }) {
  const t = useTheme();
  return (
    <View style={[st.box, on ? { backgroundColor: fill } : { borderWidth: 1.5, borderColor: t.check }]}>
      {on && <Icon name="check" size={14} color={mark} width={3} />}
    </View>
  );
}

/** A tickable row: title + small line, optional icon circle on the left. */
export function CheckRow({ title, sub, on, onPress, fill, mark, icon, strike = false }: { title: string; sub: string; on: boolean; onPress: () => void; fill: string; mark: string; icon?: { name?: IconName; path?: string; bg: string; color: string }; strike?: boolean }) {
  const t = useTheme();
  return (
    <Tap accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={title} onPress={onPress}
      style={[st.row, { backgroundColor: t.card, borderColor: t.line }, icon ? st.rowIcon : st.rowPlain]}>
      {!icon && <Tick on={on} fill={fill} mark={mark} />}
      {icon && <View style={[st.circle34, { backgroundColor: icon.bg }]}>{icon.path ? <PathIcon d={icon.path} size={18} color={icon.color} /> : <Icon name={icon.name ?? 'habit'} size={18} color={icon.color} />}</View>}
      <View style={{ flex: 1, gap: 1 }}>
        <Text style={{ fontSize: 14, fontFamily: F[800], color: strike && on ? t.muted : t.ink, textDecorationLine: strike && on ? 'line-through' : 'none' }}>{title}</Text>
        <Text style={{ fontSize: 12, fontFamily: F[600], color: t.muted }}>{sub}</Text>
      </View>
      {icon && <Tick on={on} fill={fill} mark={mark} />}
    </Tap>
  );
}

/** Small "go deeper" link under an area. */
export function MoreLink({ label, onPress }: { label: string; onPress: () => void }) {
  const t = useTheme();
  return (
    <Tap accessibilityRole="link" onPress={onPress} style={{ marginTop: 10, alignSelf: 'center', minHeight: 24, justifyContent: 'center' }}>
      <Text style={{ fontSize: 13, fontFamily: F[800], color: t.muted }}>{label}</Text>
    </Tap>
  );
}

export function Sparkle({ size, color }: { size: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M12 2l2.2 6.6L21 11l-6.8 2.3L12 20l-2.2-6.7L3 11l6.8-2.4z" fill={color} />
    </Svg>
  );
}

export const st = StyleSheet.create({
  hero: { marginTop: 16, marginHorizontal: 16, borderRadius: 32, padding: 22, overflow: 'hidden', gap: 10 },
  heroTitle: { fontFamily: F.serifItalic, fontSize: 44, lineHeight: 46.2 },
  secHead: { paddingTop: 20, paddingHorizontal: 24, paddingBottom: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  list: { marginHorizontal: 16, gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderRadius: 22 },
  rowPlain: { paddingVertical: 12, paddingHorizontal: 14 },
  rowIcon: { paddingTop: 10, paddingBottom: 10, paddingLeft: 10, paddingRight: 14 },
  box: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  circle34: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  card: { marginTop: 12, marginHorizontal: 16, borderWidth: 1, borderRadius: 26 },
  chip: { fontSize: 12, fontFamily: F[800], paddingVertical: 7, paddingHorizontal: 11, borderRadius: 12, overflow: 'hidden' },
});
