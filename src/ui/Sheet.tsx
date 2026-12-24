// Shared bottom sheet + small form parts (same look as the "New habit" / "Add a product" sheets).
import React from 'react';
import { KeyboardAvoidingView, Modal, StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, { FadeIn, SlideInDown } from 'react-native-reanimated';
import { F, useTheme } from '@/theme/theme';
import { Text, TextInput } from '@/ui/Text';
import { Tap } from '@/ui/motion';
import { PathIcon } from '@/ui/Icon';
import { useTop } from '@/ui/Onboard';
import { getLang, tr } from '@/i18n';

export function Sheet({ a, b, onClose, children }: { a: string; b: string; onClose: () => void; children: React.ReactNode }) {
  const t = useTheme();
  const { bottom } = useTop();
  // Translate the title as one phrase (word order differs), last word in italics.
  if (getLang() !== 'en') {
    const full = tr(a + b);
    const k = full.lastIndexOf(' ');
    if (full !== a + b) { a = k > 0 ? full.slice(0, k + 1) : ''; b = k > 0 ? full.slice(k + 1) : full; }
  }
  // A Modal sits above the bottom bar, and Android's back button closes it.
  return (
    <Modal transparent visible animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <Animated.View entering={FadeIn.duration(300)} style={[StyleSheet.absoluteFill, { backgroundColor: t.scrim }]}>
        <Tap accessibilityLabel="Close" onPress={onClose} style={{ flex: 1 }} />
      </Animated.View>
      <KeyboardAvoidingView behavior="padding" style={s.kav} pointerEvents="box-none">
        <Animated.View entering={SlideInDown.duration(450)} style={[s.sheet, { backgroundColor: t.bg, paddingBottom: bottom }]}>
          <View style={{ alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: t.line }} />
          <Text style={{ fontFamily: F.serif, fontSize: 32, lineHeight: 33.6, color: t.ink }}>{a}<Text style={{ fontFamily: F.serifItalic }}>{b}</Text></Text>
          {children}
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export function Field({ value, onChange, label, placeholder, max = 40, autoFocus = false }: { value: string; onChange: (v: string) => void; label: string; placeholder?: string; max?: number; autoFocus?: boolean }) {
  const t = useTheme();
  return (
    <TextInput value={value} onChangeText={onChange} placeholder={placeholder} placeholderTextColor={t.muted} accessibilityLabel={label} maxLength={max} autoFocus={autoFocus}
      style={{ minHeight: 50, borderRadius: 16, borderWidth: 1, borderColor: t.line, backgroundColor: t.card, paddingHorizontal: 14, fontSize: 15, fontFamily: F[600], color: t.ink }} />
  );
}

/** Small label above a group of choices. */
export function Label({ children }: { children: string }) {
  const t = useTheme();
  return <Text style={{ fontSize: 13, fontFamily: F[800], color: t.muted, marginBottom: -6 }}>{children}</Text>;
}

/** Segmented choice: one of a few options. */
export function Seg<K extends string>({ value, options, onChange }: { value: K | null; options: [K, string][]; onChange: (k: K) => void }) {
  const t = useTheme();
  // Small phones: width follows the word, so "Nächste Woche" isn't cut off.
  const { width } = useWindowDimensions();
  const small = width < 385 && options.length > 3;
  return (
    <View accessibilityRole="radiogroup" style={[s.tabs, { backgroundColor: t.card, borderColor: t.line }]}>
      {options.map(([k, l]) => (
        <Tap key={k} accessibilityRole="radio" accessibilityState={{ checked: value === k }} onPress={() => onChange(k)} style={[s.tab, small && { flexGrow: 1, flexShrink: 1, flexBasis: 'auto' }, value === k && { backgroundColor: t.action }]}>
          <Text numberOfLines={1} style={{ fontSize: small ? (width < 350 ? 11 : 12) : 13, fontFamily: F[800], color: value === k ? t.onAction : t.ink }}>{l}</Text>
        </Tap>
      ))}
    </View>
  );
}

/** − value + row. */
export function Stepper({ label, value, text, min, max, onChange }: { label: string; value: number; text: string; min: number; max: number; onChange: (v: number) => void }) {
  const t = useTheme();
  const b = (d: string, v: number, l: string, off: boolean) => (
    <Tap accessibilityRole="button" accessibilityLabel={l} accessibilityState={{ disabled: off }} disabled={off} onPress={() => onChange(v)}
      style={[s.mini, { borderColor: t.line, backgroundColor: t.card, opacity: off ? 0.4 : 1 }]}>
      <PathIcon d={d} size={16} color={t.ink} width={2} />
    </Tap>
  );
  return (
    <View style={[s.step, { backgroundColor: t.card, borderColor: t.line }]}>
      <Text style={{ flex: 1, fontSize: 15, fontFamily: F[800], color: t.ink }}>{label}</Text>
      {b('M5 12h14', value - 1, `Less ${label.toLowerCase()}`, value <= min)}
      <Text style={{ fontSize: 15, fontFamily: F[800], color: t.ink, minWidth: 64, textAlign: 'center' }}>{text}</Text>
      {b('M12 5v14M5 12h14', value + 1, `More ${label.toLowerCase()}`, value >= max)}
    </View>
  );
}

/** Two quiet buttons side by side (e.g. Move up / Move down). */
export function Pair({ items }: { items: [string, string, () => void, boolean][] }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      {items.map(([label, icon, fn, off]) => (
        <Tap key={label} accessibilityRole="button" accessibilityState={{ disabled: off }} disabled={off} onPress={fn}
          style={[s.pair, { borderColor: t.line, backgroundColor: t.card, opacity: off ? 0.4 : 1 }]}>
          <PathIcon d={icon} size={16} color={t.ink} width={2} />
          <Text style={{ fontSize: 14, fontFamily: F[800], color: t.ink }}>{label}</Text>
        </Tap>
      ))}
    </View>
  );
}

/** Red text button for delete / remove. */
export function DangerBtn({ label, onPress }: { label: string; onPress: () => void }) {
  const t = useTheme();
  return (
    <Tap accessibilityRole="button" onPress={onPress} style={{ minHeight: 44, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontSize: 15, fontFamily: F[800], color: t.danger }}>{label}</Text>
    </Tap>
  );
}

export const UP = 'M12 19V5M6 11l6-6 6 6';
export const DOWN = 'M12 5v14M6 13l6 6 6-6';

const s = StyleSheet.create({
  kav: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  sheet: { borderTopLeftRadius: 36, borderTopRightRadius: 36, paddingTop: 12, paddingHorizontal: 16, gap: 14 },
  tabs: { borderWidth: 1, borderRadius: 22, padding: 4, flexDirection: 'row', gap: 4 },
  tab: { flex: 1, minHeight: 40, borderRadius: 18, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  step: { minHeight: 58, borderWidth: 1, borderRadius: 20, paddingLeft: 16, paddingRight: 8, flexDirection: 'row', alignItems: 'center', gap: 6 },
  mini: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  pair: { flex: 1, minHeight: 48, borderRadius: 24, borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
});
