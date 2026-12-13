// Shown at the top of a screen opened for a past day: which day, and the way back.
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { F, useTheme } from '@/theme/theme';
import { Text } from '@/ui/Text';
import { Tap } from '@/ui/motion';
import { Icon } from '@/ui/Icon';
import { ISODate, shortDay } from '@/lib/dates';

// Return to the existing Calendar instead of stacking a second one:
// tab screens (habits, food) navigate; stack screens (skin diary) close back down to it.
export const backToCalendar = (day: ISODate, stack = false) => {
  const to = { pathname: '/calendar' as const, params: { day } };
  if (stack) router.dismissTo(to); else router.navigate(to);
};

export function DayBanner({ day, stack = false }: { day: ISODate; stack?: boolean }) {
  const t = useTheme();
  return (
    <View style={[s.wrap, { backgroundColor: t.panel }]}>
      <Icon name="cal" size={18} color={t.ink} />
      <Text style={{ flex: 1, fontSize: 14, fontFamily: F[800], color: t.ink }}>{`Editing ${shortDay(day)}`}</Text>
      <Tap accessibilityRole="button" accessibilityLabel="Back to calendar" onPress={() => backToCalendar(day, stack)} style={[s.btn, { backgroundColor: t.card, borderColor: t.line }]}>
        <Icon name="chevL" size={14} color={t.ink} width={2} />
        <Text style={{ fontSize: 13, fontFamily: F[800], color: t.ink }}>Calendar</Text>
      </Tap>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { marginTop: 14, marginHorizontal: 16, minHeight: 56, borderRadius: 22, paddingLeft: 16, paddingRight: 6, flexDirection: 'row', alignItems: 'center', gap: 10 },
  btn: { minHeight: 44, paddingLeft: 10, paddingRight: 14, borderRadius: 22, borderWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 4 },
});
