import React from 'react';
import { Redirect, Tabs } from 'expo-router';
import { useStore } from '@/state/store';
import { BottomNav } from '@/ui/BottomNav';

export default function TabsLayout() {
  const { s } = useStore();
  if (!s.onboarded) return <Redirect href="/welcome" />;
  return (
    <Tabs tabBar={(p) => <BottomNav {...p} />} screenOptions={{ headerShown: false, animation: 'none' }}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="calendar" />
      <Tabs.Screen name="skin" />
      <Tabs.Screen name="workouts" />
      <Tabs.Screen name="habits" />
      <Tabs.Screen name="todos" />
      <Tabs.Screen name="insights" />
      <Tabs.Screen name="food" />
    </Tabs>
  );
}
