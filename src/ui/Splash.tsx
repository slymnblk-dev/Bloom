// Opening animation (board SplashA "Petals bloom"): the four icon petals grow
// apart, "Bloom" fades up, then the whole layer fades away. ~1.5s, only on a
// fresh start; skipped when the phone asks for reduced motion.
import React, { useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import Animated, { Easing, runOnJS, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { Text } from '@/ui/Text';
import { F, useTheme } from '@/theme/theme';

const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);
const R = 34; // petal radius
const OFF = 18; // how far each petal moves out
const PETALS: [string, number, number][] = [['period', -1, -1], ['follicular', 1, -1], ['ovulation', 1, 1], ['luteal', -1, 1]];

/** `?splash=hold` (web preview only) keeps the finished frame on screen, for the design check. */
const holdForCheck = () => Platform.OS === 'web' && typeof location !== 'undefined' && new URLSearchParams(location.search).get('splash') === 'hold';

export function Splash() {
  const t = useTheme();
  const reduce = useReducedMotion();
  const hold = holdForCheck();
  const [done, setDone] = useState(reduce && !hold);
  const fade = useSharedValue(1);
  useEffect(() => {
    if (done || hold) return;
    fade.value = withDelay(1300, withTiming(0, { duration: 300 }, (ok) => { if (ok) runOnJS(setDone)(true); }));
  }, [done, hold, fade]);
  const layer = useAnimatedStyle(() => ({ opacity: fade.value }));
  if (done) return null;
  return (
    <Animated.View pointerEvents={hold ? 'auto' : 'none'} style={[StyleSheet.absoluteFill, st.layer, { backgroundColor: t.bg }, layer]} accessibilityLabel="Bloom">
      <View style={st.petals}>
        {PETALS.map(([phase, dx, dy], i) => <Petal key={phase} color={t.phase[phase as keyof typeof t.phase]} dx={dx * OFF} dy={dy * OFF} delay={i * 80} instant={hold} />)}
      </View>
      <Word instant={hold} />
    </Animated.View>
  );
}

function Petal({ color, dx, dy, delay, instant }: { color: string; dx: number; dy: number; delay: number; instant: boolean }) {
  const p = useSharedValue(instant ? 1 : 0);
  useEffect(() => { if (!instant) p.value = withDelay(delay, withTiming(1, { duration: 560, easing: EASE })); }, [instant, delay, p]);
  const a = useAnimatedStyle(() => ({
    opacity: Math.min(1, p.value * 1.6) * 0.9,
    transform: [{ translateX: dx * p.value }, { translateY: dy * p.value }, { scale: 0.2 + 0.8 * p.value }],
  }));
  return <Animated.View style={[st.petal, { backgroundColor: color }, a]} />;
}

function Word({ instant }: { instant: boolean }) {
  const t = useTheme();
  const p = useSharedValue(instant ? 1 : 0);
  useEffect(() => { if (!instant) p.value = withDelay(420, withTiming(1, { duration: 320, easing: Easing.out(Easing.ease) })); }, [instant, p]);
  const a = useAnimatedStyle(() => ({ opacity: p.value, transform: [{ translateY: 8 * (1 - p.value) }] }));
  return (
    <Animated.View style={a}>
      <Text style={{ fontFamily: F.serifItalic, fontSize: 56, lineHeight: 56, color: t.ink }}>Bloom</Text>
    </Animated.View>
  );
}

const st = StyleSheet.create({
  layer: { zIndex: 100, alignItems: 'center', justifyContent: 'center', gap: 22 },
  petals: { width: 150, height: 150 },
  petal: { position: 'absolute', left: 75 - R, top: 75 - R, width: 2 * R, height: 2 * R, borderRadius: R },
});
