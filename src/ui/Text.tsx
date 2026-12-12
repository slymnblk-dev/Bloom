// App-wide Text and TextInput. They follow the phone's text size, but cap it
// at 1.3x so very large settings stay readable without breaking layouts.
import React, { ComponentProps } from 'react';
import { Text as RNText, TextInput as RNTextInput } from 'react-native';

export const MAX_SCALE = 1.3;

export function Text(p: ComponentProps<typeof RNText>) {
  return <RNText maxFontSizeMultiplier={MAX_SCALE} {...p} />;
}

export function TextInput(p: ComponentProps<typeof RNTextInput>) {
  return <RNTextInput maxFontSizeMultiplier={MAX_SCALE} {...p} />;
}
