// Shared onboarding parts, matching the prototype: back + 5-step bar, big CTA, switch.
import React, { useEffect } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/ui/Text';
import { router, Href } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { F, useTheme } from '@/theme/theme';
import { EXTRA, Icon, PathIcon } from './Icon';
import { Tap } from './motion';

/** Back to the previous screen, or to `fallback` when opened directly. */
export function goBack(fallback: Href) {
  if (router.canGoBack()) router.back();
  else router.replace(fallback);
}

export function useTop() {
  const insets = useSafeAreaInsets();
  return { top: Math.max(54, insets.top + 10), bottom: Math.max(30, insets.bottom + 10) };
}

export function BackBtn({ onPress, label = 'Back' }: { onPress: () => void; label?: string }) {
  const t = useTheme();
  return (
    <Tap accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={[st.round, { backgroundColor: t.card, borderColor: t.line }]}>
      <Icon name={label === 'Back' ? 'chevL' : 'close'} size={18} color={t.ink} width={2} />
    </Tap>
  );
}

export function Steps({ step, back }: { step: number; back: Href }) {
  const t = useTheme();
  const { top } = useTop();
  return (
    <View style={[st.top, { paddingTop: top }]}>
      <BackBtn onPress={() => goBack(back)} />
      <View style={{ flexGrow: 1, flexDirection: 'row', gap: 6 }} accessibilityRole="progressbar" accessibilityLabel={`Step ${step} of 5`}>
        {[1, 2, 3, 4, 5].map((i) => (
          <View key={i} style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: i <= step ? t.action : t.line }} />
        ))}
      </View>
      <Text style={{ fontSize: 13, fontFamily: F[700], color: t.muted }}>{step} / 5</Text>
    </View>
  );
}

export function Cta({ label, onPress, arrow = true, disabled = false }: { label: string; onPress: () => void; arrow?: boolean; disabled?: boolean }) {
  const t = useTheme();
  return (
    <Tap accessibilityRole="button" accessibilityState={{ disabled }} disabled={disabled} onPress={onPress} style={[st.cta, { backgroundColor: t.action, opacity: disabled ? 0.4 : 1 }]}>
      <Text style={{ fontSize: 16, fontFamily: F[800], color: t.onAction }}>{label}</Text>
      {arrow && <PathIcon d={EXTRA.arrowR} size={18} color={t.plusOnAction} width={2.2} />}
    </Tap>
  );
}

export function Bottom({ children, gap = 6, bottom, center = false }: { children: React.ReactNode; gap?: number; bottom?: number; center?: boolean }) {
  const t = useTheme();
  const { bottom: b } = useTop();
  return (
    <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 20, paddingTop: 10, paddingBottom: bottom ?? b, backgroundColor: t.bg, gap, alignItems: center ? 'center' : 'stretch' }}>
      {children}
    </View>
  );
}

/** A screen that scrolls on small phones; a <Bottom> child stays pinned with its own band. */
export function Page({ children }: { children: React.ReactNode }) {
  const t = useTheme();
  const kids = React.Children.toArray(children) as React.ReactElement[];
  const foot = kids.filter((c) => c?.type === Bottom);
  const body = kids.filter((c) => c?.type !== Bottom);
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: foot.length ? 170 : 40 }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">{body}</ScrollView>
      {foot}
    </View>
  );
}

export function LinkBtn({ label, onPress, height = 46, underline = false }: { label: string; onPress: () => void; height?: number; underline?: boolean }) {
  const t = useTheme();
  return (
    <Tap accessibilityRole="link" onPress={onPress} style={{ height, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontSize: 14, fontFamily: F[700], color: t.ink, textDecorationLine: underline ? 'underline' : 'none' }}>{label}</Text>
    </Tap>
  );
}

/** Pill switch; colors per the board it sits on. */
export function Switch({ on, trackOff, trackOn, knobOff, knobOn, small = false }: { on: boolean; trackOff: string; trackOn: string; knobOff: string; knobOn: string; small?: boolean }) {
  const W = small ? 44 : 48, H = small ? 26 : 28, K = small ? 20 : 22, X = W - K - 6;
  const reduce = useReducedMotion();
  const x = useSharedValue(on ? X : 0);
  useEffect(() => {
    x.value = reduce ? (on ? X : 0) : withSpring(on ? X : 0, { damping: 12, stiffness: 260 });
  }, [on]);
  const k = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  return (
    <View style={{ width: W, height: H, borderRadius: H / 2, padding: 3, justifyContent: 'center', backgroundColor: on ? trackOn : trackOff, flexShrink: 0 }}>
      <Animated.View style={[{ width: K, height: K, borderRadius: K / 2, backgroundColor: on ? knobOn : knobOff }, k]} />
    </View>
  );
}

/** Fades content in on change (used for helper notes). */
export function useFade(dep: unknown) {
  const o = useSharedValue(1);
  useEffect(() => { o.value = 0.3; o.value = withTiming(1, { duration: 300 }); }, [dep]);
  return useAnimatedStyle(() => ({ opacity: o.value }));
}

const st = StyleSheet.create({
  top: { paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', gap: 14 },
  round: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  cta: { minHeight: 58, borderRadius: 29, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
});
