// Floating bottom bar: matches the prototype nav (max 5 slots, no + button).
import React, { useState } from 'react';
import { router } from 'expo-router';
import { MoreSheet } from '@/screens/Spaces';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Tabs } from 'expo-router';

type BottomTabBarProps = Parameters<NonNullable<React.ComponentProps<typeof Tabs>['tabBar']>>[0];
import { useTheme } from '@/theme/theme';
import { useStore } from '@/state/store';
import { TAB_LABEL, TabKey, navTabs } from '@/lib/nav';
import { Icon, IconName } from './Icon';
import { Rise, Tap } from './motion';

export const ROUTE: Record<TabKey, string> = {
  today: 'index', cal: 'calendar', skin: 'skin', work: 'workouts', habit: 'habits', todo: 'todos',
  ins: 'insights', food: 'food', mood: 'index', more: 'more', grid: 'spaces',
};
const ICON: Record<TabKey, IconName> = {
  today: 'today', cal: 'cal', skin: 'skin', work: 'work', habit: 'habit', todo: 'todo', ins: 'ins', food: 'food', mood: 'mood', more: 'more', grid: 'grid',
};

export function BottomNav({ state, navigateToTab }: BottomTabBarProps) {
  const t = useTheme();
  const { s } = useStore();
  const insets = useSafeAreaInsets();
  const current = state.routes[state.index]?.name;
  const tabs = navTabs(s.spaces, s.navOrder);
  const [more, setMore] = useState(false);
  if (current === 'workouts' || current === 'food') return null; // these screens have their own bottom buttons (as designed)
  const goTab = (name: string) => { const r = state.routes.find((x) => x.name === name); if (r) navigateToTab(r.key); };
  return (
    <>
    <Rise delay={300} nav style={[st.nav, { bottom: Math.max(24, insets.bottom), backgroundColor: t.card, borderColor: t.line, boxShadow: `0 12px 32px ${t.shadow}` }]}>
      <View style={st.inner} accessibilityRole="tablist">
        {tabs.map((k) => {
          const active = ROUTE[k] === current;
          return (
            <Tap key={k} accessibilityRole="tab" accessibilityLabel={TAB_LABEL[k]} accessibilityState={{ selected: active }} onPress={() => (k === 'more' ? setMore(true) : k === 'grid' ? router.push('/spaces') : goTab(ROUTE[k]))} style={[st.item, active && { backgroundColor: t.action }]}>
              <Icon name={ICON[k]} size={22} color={active ? t.onAction : t.ink} />
            </Tap>
          );
        })}
      </View>
    </Rise>
    <MoreSheet open={more} onClose={() => setMore(false)} go={(r) => { setMore(false); goTab(r); }} />
    </>
  );
}

const st = StyleSheet.create({
  nav: { position: 'absolute', left: 20, right: 20, height: 68, borderWidth: 1, borderRadius: 34 },
  inner: { flex: 1, flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', paddingHorizontal: 6 },
  item: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
});
