import React, { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'react-native';
import { useReminderSync } from '@/lib/notify';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import { Manrope_400Regular, Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold, Manrope_800ExtraBold } from '@expo-google-fonts/manrope';
import { InstrumentSerif_400Regular, InstrumentSerif_400Regular_Italic } from '@expo-google-fonts/instrument-serif';
import { StoreProvider, useStore } from '@/state/store';
import { ThemeProvider, dark, light } from '@/theme/theme';
import { Splash } from '@/ui/Splash';
import { UndoProvider } from '@/ui/Undo';

function Themed() {
  const { s } = useStore();
  const system = useColorScheme();
  const t = s.themeName === 'dark' || (s.themeName === 'auto' && system === 'dark') ? dark : light;
  useReminderSync();
  return (
    <ThemeProvider theme={t}>
      <UndoProvider>
      {/* Status bar hidden by default for a calm, full-screen feel. */}
      <StatusBar style={t.dark ? 'light' : 'dark'} hidden />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: t.bg }, animation: 'fade' }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="log" options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="profile" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="reminders" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="player" options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="export" options={{ animation: 'slide_from_right' }} />
        {['welcome', 'goals', 'avatar', 'body', 'setup', 'privacy', 'policy', 'paywall', 'skin-diary', 'skin-pattern', 'shelf', 'avatar-edit', 'spaces'].map((n) => (
          <Stack.Screen key={n} name={n} options={{ animation: 'slide_from_right' }} />
        ))}
      </Stack>
      </UndoProvider>
      <Splash />
    </ThemeProvider>
  );
}

export default function Root() {
  const [loaded, error] = useFonts({ Manrope_400Regular, Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold, Manrope_800ExtraBold, InstrumentSerif_400Regular, InstrumentSerif_400Regular_Italic });
  // Never stay blank: if fonts fail or are slow, open with system fonts.
  const [waited, setWaited] = useState(false);
  useEffect(() => { const id = setTimeout(() => setWaited(true), 3000); return () => clearTimeout(id); }, []);
  if (!loaded && !error && !waited) return null;
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <Themed />
      </StoreProvider>
    </SafeAreaProvider>
  );
}
