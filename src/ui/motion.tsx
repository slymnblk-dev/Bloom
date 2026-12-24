// Premium micro-interactions from the prototype, built with Reanimated.
// Every animation turns off when the phone's "Reduce motion" is on.
import React, { useEffect } from 'react';
import { Pressable, PressableProps, StyleProp, ViewStyle } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withSequence, withSpring, withTiming } from 'react-native-reanimated';

import { trLabel } from '@/i18n';

export const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);

/** Content rises 14px and fades in. Stagger with `delay`. */
export function Rise({ delay = 0, nav = false, style, children }: { delay?: number; nav?: boolean; style?: StyleProp<ViewStyle>; children: React.ReactNode }) {
  const reduce = useReducedMotion();
  const p = useSharedValue(reduce ? 1 : 0);
  useEffect(() => {
    if (!reduce) p.value = withDelay(delay, withTiming(1, { duration: nav ? 800 : 700, easing: EASE }));
  }, []);
  const a = useAnimatedStyle(() => ({
    opacity: p.value,
    transform: [{ translateY: (1 - p.value) * (nav ? 24 : 14) }, { scale: nav ? 0.96 + 0.04 * p.value : 1 }],
  }));
  return <Animated.View style={[style, a]}>{children}</Animated.View>;
}

const APressable = Animated.createAnimatedComponent(Pressable);

/** Pressable that gently shrinks to 96% while pressed. Layout styles apply to the button itself. */
export function Tap({ style, children, ...rest }: Omit<PressableProps, 'style'> & { style?: StyleProp<ViewStyle> | any[]; children?: React.ReactNode }) {
  const reduce = useReducedMotion();
  const s = useSharedValue(1);
  const a = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  return (
    <APressable
      {...rest}
      accessibilityLabel={rest.accessibilityLabel && trLabel(rest.accessibilityLabel)}
      style={[style, a]}
      onPressIn={(e) => { if (!reduce) s.value = withTiming(0.96, { duration: 220, easing: EASE }); rest.onPressIn?.(e); }}
      onPressOut={(e) => { s.value = withTiming(1, { duration: 220, easing: EASE }); rest.onPressOut?.(e); }}
    >
      {children}
    </APressable>
  );
}

/** Slow float (moon in the hero card). */
export function Float({ style, children }: { style?: StyleProp<ViewStyle>; children: React.ReactNode }) {
  const reduce = useReducedMotion();
  const y = useSharedValue(0);
  useEffect(() => {
    if (!reduce) y.value = withRepeat(withSequence(withTiming(-6, { duration: 3000, easing: Easing.inOut(Easing.ease) }), withTiming(0, { duration: 3000, easing: Easing.inOut(Easing.ease) })), -1);
  }, []);
  const a = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  return <Animated.View style={[style, a]}>{children}</Animated.View>;
}

/** Slow breathing scale (success bloom). */
export function Breathe({ style, children }: { style?: StyleProp<ViewStyle>; children: React.ReactNode }) {
  const reduce = useReducedMotion();
  const k = useSharedValue(1);
  useEffect(() => {
    if (!reduce) k.value = withRepeat(withSequence(withTiming(1.035, { duration: 3500, easing: Easing.inOut(Easing.ease) }), withTiming(1, { duration: 3500, easing: Easing.inOut(Easing.ease) })), -1);
  }, []);
  const a = useAnimatedStyle(() => ({ transform: [{ scale: k.value }] }));
  return <Animated.View style={[style, a]}>{children}</Animated.View>;
}

/** Cycle-bar segment: grows up, and today's segment keeps a soft pulse. */
export function BarSeg({ index, pulse, dim = 1, style }: { index: number; pulse: boolean; dim?: number; style: StyleProp<ViewStyle> }) {
  const reduce = useReducedMotion();
  const g = useSharedValue(reduce ? 1 : 0);
  const p = useSharedValue(1);
  useEffect(() => {
    if (reduce) return;
    g.value = withDelay(300 + index * 22, withTiming(1, { duration: 500, easing: EASE }));
    if (pulse) p.value = withDelay(1100 + index * 22, withRepeat(withSequence(withTiming(1.3, { duration: 1300 }), withTiming(1, { duration: 1300 })), -1));
  }, []);
  const a = useAnimatedStyle(() => ({ opacity: dim * Math.min(1, g.value * 1.2), transform: [{ scaleY: g.value * p.value }] }));
  return <Animated.View style={[style, a]} />;
}

/** Progress bar fill that grows from the left. */
export function GrowX({ style }: { style: StyleProp<ViewStyle> }) {
  const reduce = useReducedMotion();
  const g = useSharedValue(reduce ? 1 : 0);
  useEffect(() => {
    if (!reduce) g.value = withDelay(400, withTiming(1, { duration: 1000, easing: EASE }));
  }, []);
  const a = useAnimatedStyle(() => ({ transform: [{ scaleX: g.value }] }));
  return <Animated.View style={[style, { transformOrigin: 'left' }, a]} />;
}

/** Springy scale for a picked item (mood face, flow tile). */
export function usePop(on: boolean, to = 1.12) {
  const reduce = useReducedMotion();
  const k = useSharedValue(on ? to : 1);
  useEffect(() => {
    k.value = reduce ? (on ? to : 1) : withSpring(on ? to : 1, { damping: 9, stiffness: 220 });
  }, [on]);
  return useAnimatedStyle(() => ({ transform: [{ scale: k.value }] }));
}
