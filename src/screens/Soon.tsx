// Placeholder for spaces that arrive in later build slices.
import React from 'react';
import { View } from 'react-native';
import { Text } from '@/ui/Text';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { F, useTheme } from '@/theme/theme';
import { Icon } from '@/ui/Icon';
import { Rise, Tap } from '@/ui/motion';

export default function Soon({ title, line, close = false }: { title: string; line: string; close?: boolean }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: t.bg, paddingTop: Math.max(54, insets.top + 10), paddingHorizontal: 24 }}>
      {close && (
        <Tap accessibilityRole="button" accessibilityLabel="Close" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
          style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: t.line, backgroundColor: t.card, alignItems: 'center', justifyContent: 'center', marginBottom: 16, marginLeft: -4 }}>
          <Icon name="close" size={18} color={t.ink} width={2} />
        </Tap>
      )}
      <Rise delay={0}><Text style={{ fontFamily: F.serifItalic, fontSize: 42, lineHeight: 42, color: t.ink }}>{title}</Text></Rise>
      <Rise delay={60} style={{ marginTop: 18, backgroundColor: t.card, borderWidth: 1, borderColor: t.line, borderRadius: 28, padding: 18, gap: 6 }}>
        <Text style={{ fontSize: 12, fontFamily: F[800], letterSpacing: 0.96, textTransform: 'uppercase', color: t.muted }}>Next build</Text>
        <Text style={{ fontSize: 15, fontFamily: F[600], color: t.ink, lineHeight: 22 }}>{line}</Text>
      </Rise>
    </View>
  );
}
