// "Deleted · Undo" toast. Any screen calls useUndo().show(text, undo).
// One toast at a time; it hides itself after 5 seconds.
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { F, useTheme } from '@/theme/theme';
import { Text } from '@/ui/Text';
import { Tap } from '@/ui/motion';

type Toast = { id: number; text: string; undo: () => void };
const Ctx = createContext<{ show: (text: string, undo: () => void) => void }>({ show: () => {} });
export const useUndo = () => useContext(Ctx);

export function UndoProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const show = useCallback((text: string, undo: () => void) => {
    if (timer.current) clearTimeout(timer.current);
    setToast({ id: Date.now(), text, undo });
    timer.current = setTimeout(() => setToast(null), 5000);
  }, []);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  return (
    <Ctx.Provider value={{ show }}>
      {children}
      {toast && <UndoToast key={toast.id} toast={toast} onDone={() => setToast(null)} />}
    </Ctx.Provider>
  );
}

function UndoToast({ toast, onDone }: { toast: Toast; onDone: () => void }) {
  const t = useTheme();
  const { bottom } = useSafeAreaInsets();
  return (
    <Animated.View entering={FadeInDown.duration(250)} exiting={FadeOut.duration(200)} pointerEvents="box-none"
      style={[s.wrap, { bottom: Math.max(bottom, 12) + 92 }]}>
      <View accessibilityRole="alert" style={[s.pill, { backgroundColor: t.ink }]}>
        <Text style={{ flex: 1, fontSize: 14, fontFamily: F[700], color: t.bg }} numberOfLines={1}>{toast.text}</Text>
        <Tap accessibilityRole="button" accessibilityLabel="Undo" onPress={() => { toast.undo(); onDone(); }} style={s.btn}>
          <Text style={{ fontSize: 14, fontFamily: F[800], color: t.dark ? t.action : t.tintPeriod }}>Undo</Text>
        </Tap>
      </View>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  wrap: { position: 'absolute', left: 16, right: 16, alignItems: 'center' },
  pill: { minHeight: 52, maxWidth: 420, width: '100%', borderRadius: 26, paddingLeft: 20, paddingRight: 6, flexDirection: 'row', alignItems: 'center', gap: 8 },
  btn: { minHeight: 44, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center' },
});
