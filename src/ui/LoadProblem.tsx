// Shown only when the phone can't open her saved data right now. Better than
// silently starting empty: nothing is changed, and she can try again.
import React from 'react';
import { Pressable, StyleSheet, View, useColorScheme } from 'react-native';
import { resolveLang, tr } from '@/i18n';
import { Text } from '@/ui/Text';
import { F, dark, light } from '@/theme/theme';

export function LoadProblem({ onRetry }: { onRetry: () => void }) {
  const t = useColorScheme() === 'dark' ? dark : light;
  const say = (x: string) => tr(x, resolveLang('auto')); // her language setting isn't loaded yet
  return (
    <View style={[s.page, { backgroundColor: t.bg }]}>
      <Text raw style={{ fontFamily: F.serifItalic, fontSize: 38, lineHeight: 42, color: t.ink, textAlign: 'center' }}>{say('One moment.')}</Text>
      <Text raw style={{ fontSize: 15, lineHeight: 22, fontFamily: F[600], color: t.muted, textAlign: 'center' }}>{say('Your data is safe, but your phone could not open it just now.')}</Text>
      <Pressable accessibilityRole="button" onPress={onRetry} style={[s.btn, { backgroundColor: t.action }]}>
        <Text raw style={{ fontSize: 16, fontFamily: F[800], color: t.onAction }}>{say('Try again')}</Text>
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 14 },
  btn: { marginTop: 10, minHeight: 58, paddingHorizontal: 32, borderRadius: 29, alignItems: 'center', justifyContent: 'center' },
});
