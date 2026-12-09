// Illustrated avatar from the prototype (skin tone, hair style, hair color).
import React from 'react';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import type { AvatarLook } from '@/state/store';

export const TONES: [string, string][] = [['Very light', '#FBE3D3'], ['Light', '#F6D9C8'], ['Medium light', '#E8B996'], ['Medium', '#C98E68'], ['Medium dark', '#9B6545'], ['Dark', '#6B4330']];
export const HAIRS: [string, string][] = [['Black', '#2B1B1A'], ['Dark brown', '#4A2E2A'], ['Light brown', '#8A5A3C'], ['Blonde', '#D9B07A'], ['Red', '#B5533C']];
export const STYLES: [AvatarLook['style'], string][] = [['long', 'Long'], ['bob', 'Bob'], ['curly', 'Curly'], ['bun', 'Bun']];

export function AvatarFace({ look, width = 180, height = 202, viewBox = '0 0 160 180' }: { look: AvatarLook; width?: number; height?: number; viewBox?: string }) {
  const skin = TONES[look.tone]?.[1] ?? TONES[1][1];
  const hair = HAIRS[look.hair]?.[1] ?? HAIRS[1][1];
  return (
    <Svg width={width} height={height} viewBox={viewBox} accessibilityLabel="Your avatar">
      {look.style === 'long' && <Path d="M30 74C26 32 54 8 82 8c30 0 54 24 50 66-2 28 6 62 16 94H14c10-32 18-66 16-94z" fill={hair} />}
      {look.style === 'bob' && <Path d="M30 74C26 32 54 8 82 8c30 0 54 24 50 66 0 18 4 34 10 50H20c6-16 10-32 10-50z" fill={hair} />}
      {look.style === 'curly' && (
        <>
          {[[36, 60, 20], [30, 92, 20], [36, 122, 18], [124, 60, 20], [130, 92, 20], [124, 122, 18], [50, 30, 20], [80, 20, 22], [110, 30, 20]].map(([cx, cy, r], i) => (
            <Circle key={i} cx={cx} cy={cy} r={r} fill={hair} />
          ))}
        </>
      )}
      {look.style === 'bun' && (
        <>
          <Circle cx={80} cy={12} r={16} fill={hair} />
          <Path d="M34 74C32 40 54 18 80 18s48 22 46 56c-2 10-4 18-6 24H40c-2-6-4-14-6-24z" fill={hair} />
        </>
      )}
      <Path d="M66 138h28v32H66z" fill={skin} />
      <Ellipse cx={38} cy={90} rx={7} ry={11} fill={skin} />
      <Ellipse cx={122} cy={90} rx={7} ry={11} fill={skin} />
      <Path d="M80 24c28 0 44 24 44 56 0 34-20 66-44 66S36 114 36 80c0-32 16-56 44-56z" fill={skin} />
      <Path d="M38 62c6-24 22-38 44-38 20 0 36 12 42 32-14-10-30-14-46-14-16 0-30 6-40 20z" fill={hair} />
      <Circle cx={56} cy={102} r={10} fill="#F08FA8" opacity={0.25} />
      <Circle cx={104} cy={102} r={10} fill="#F08FA8" opacity={0.25} />
      <Path d="M54 70q8-5 16-1M90 69q8-4 16 1" fill="none" stroke={hair} strokeWidth={2.6} strokeLinecap="round" />
      <Path d="M55 82q7 5 14 0M91 82q7 5 14 0" fill="none" stroke="#3A2420" strokeWidth={2.2} strokeLinecap="round" />
      <Path d="M56 84l-2 3M60 86l-1 3M95 86l-1 3M100 86l1 3" fill="none" stroke="#3A2420" strokeWidth={1.6} strokeLinecap="round" />
      <Path d="M80 86q-4 16 0 20q4 1 6-1" fill="none" stroke="#000000" strokeOpacity={0.2} strokeWidth={2} strokeLinecap="round" />
      <Path d="M70 122q10-6 20 0q-10 8-20 0z" fill="#D9707F" />
    </Svg>
  );
}
