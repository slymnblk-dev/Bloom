// Bottom bar (G boards): Today, Calendar, Insights as icons, plus a
// floating + for logging on the right. Not customizable.
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Tabs } from 'expo-router';
import { useTheme } from '@/theme/theme';
import { Icon, IconName } from './Icon';
import { Rise, Tap } from './motion';

type BottomTabBarProps = Parameters<NonNullable<React.ComponentProps<typeof Tabs>['tabBar']>>[0];

const TABS: [string, IconName, string][] = [['index', 'today', 'Today'], ['calendar', 'cal', 'Calendar'], ['insights', 'chart', 'Insights']];
// Screens that live "under Today": the bar shows Today as current.
const UNDER_TODAY = ['skin', 'habits', 'todos'];

export function BottomNav({ state, navigateToTab }: BottomTabBarProps) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const current = state.routes[state.index]?.name;
  if (current === 'workouts' || current === 'food') return null; // these screens have their own bottom buttons
  const active = UNDER_TODAY.includes(current) ? 'index' : current;
  const goTab = (name: string) => { const r = state.routes.find((x) => x.name === name); if (r) navigateToTab(r.key); };
  const bottom = Math.max(24, insets.bottom);
  return (
    <>
      <Rise delay={300} nav style={[st.nav, { bottom, backgroundColor: t.card, borderColor: t.line, boxShadow: `0 12px 32px ${t.shadow}` }]}>
        <View style={st.inner} accessibilityRole="tablist">
          {TABS.map(([name, icon, label]) => {
            const on = name === active;
            return (
              <Tap key={name} accessibilityRole="tab" accessibilityLabel={label} accessibilityState={{ selected: on }} onPress={() => goTab(name)} style={[st.item, on && { backgroundColor: t.ink }]}>
                <Icon name={icon} size={22} color={on ? t.bg : t.ink} width={on ? 2 : 1.8} />
              </Tap>
            );
          })}
        </View>
      </Rise>
      <Rise delay={340} nav style={[st.plusWrap, { bottom }]}>
        <Tap accessibilityRole="button" accessibilityLabel="Log today" onPress={() => router.push('/log')}
          style={[st.plus, { backgroundColor: t.hero.period.deco, borderColor: t.line, boxShadow: `0 12px 32px ${t.shadow}` }]}>
          <Icon name="plus" size={28} color={t.onTintPeriod} width={2.6} />
        </Tap>
      </Rise>
    </>
  );
}

const st = StyleSheet.create({
  nav: { position: 'absolute', left: 20, right: 100, height: 68, borderWidth: 1, borderRadius: 34 },
  inner: { flex: 1, flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', paddingHorizontal: 8 },
  item: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  plusWrap: { position: 'absolute', right: 20, width: 68, height: 68 },
  plus: { width: 68, height: 68, borderRadius: 34, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});
