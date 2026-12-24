// App-wide Text and TextInput.
// - Follow the phone's text size, capped at 1.3x so layouts stay intact.
// - Translate English text into the app language (see src/i18n).
import React, { Children, ComponentProps, ReactNode } from 'react';
import { Text as RNText, TextInput as RNTextInput } from 'react-native';
import { tr } from '@/i18n';

export const MAX_SCALE = 1.3;

const translate = (c: ReactNode): ReactNode =>
  typeof c === 'string' ? tr(c) : Array.isArray(c) ? Children.map(c, (x) => (typeof x === 'string' ? tr(x) : x)) : c;

/** `raw`: her own words (names, tasks, products), never translated. */
export function Text({ children, accessibilityLabel, raw = false, ...p }: ComponentProps<typeof RNText> & { raw?: boolean }) {
  return (
    <RNText maxFontSizeMultiplier={MAX_SCALE} accessibilityLabel={accessibilityLabel && tr(accessibilityLabel)} {...p}>
      {raw ? children : translate(children)}
    </RNText>
  );
}

export function TextInput({ placeholder, accessibilityLabel, ...p }: ComponentProps<typeof RNTextInput>) {
  return <RNTextInput maxFontSizeMultiplier={MAX_SCALE} placeholder={placeholder && tr(placeholder)} accessibilityLabel={accessibilityLabel && tr(accessibilityLabel)} {...p} />;
}
