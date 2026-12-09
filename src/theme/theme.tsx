// Soft Bloom tokens, light + dark. Values come from the design system and the
// prototype's light-to-dark map, so screens match the mockups exactly.
import React, { createContext, useContext } from 'react';
import { Phase } from '@/lib/cycle';

export interface Hero { bg: string; deco: string; lab: string; tit: string }

export interface Theme {
  dark: boolean;
  bg: string; card: string; line: string; ink: string; muted: string;
  action: string; onAction: string; accent: string; plusOnAction: string;
  tintPeriod: string; onTintPeriod: string; tintFoll: string; onTintFoll: string;
  tintOv: string; onTintOv: string; tintLut: string; onTintLut: string;
  skinInk: string; check: string; panel: string; panelLine: string; panelLabel: string;
  periodStrong: string; onPeriodStrong: string; flowOn: string; onFlowOn: string; legendPeriod: string; legendFertile: string;
  predictedInk: string; predictedBorder: string; selectRing: string; dropLight: string; dropStrong: string;
  shadow: string; shadowSoft: string; moon: string; dashed: string;
  phase: Record<Phase, string>;
  hero: Record<Phase, Hero>;
  moodTints: string[];
  danger: string; scrim: string;
  dotOff: string; ring: string; swatchInset: string; knobOff: string; badge: string; onBadge: string;
  goal: Record<string, [string, string, string]>; // tint, ink, strong
}

export const light: Theme = {
  dark: false,
  bg: '#FFF7F5', card: '#FFFFFF', line: '#F3E3E8', ink: '#2B1B26', muted: '#77626E',
  action: '#2B1B26', onAction: '#FFFFFF', accent: '#F48FB0', plusOnAction: '#F48FB0',
  tintPeriod: '#FBDDE6', onTintPeriod: '#6B1E3A', tintFoll: '#FFE1D2', onTintFoll: '#5C2A14',
  tintOv: '#FFEFC2', onTintOv: '#5A430A', tintLut: '#E8DEFA', onTintLut: '#3B2768',
  skinInk: '#8A1F45', check: '#D9C2CB', panel: '#F3EEFC', panelLine: '#E2D7F5', panelLabel: '#4B3680',
  periodStrong: '#C93A6E', onPeriodStrong: '#FFFFFF', flowOn: '#C93A6E', onFlowOn: '#FFFFFF', legendPeriod: '#F48FB0', legendFertile: '#F5D27A',
  predictedInk: '#8A1F45', predictedBorder: '#F48FB0', selectRing: '#9C82D6', dropLight: '#F4B6C9', dropStrong: '#E0567F',
  shadow: 'rgba(43,27,38,0.08)', shadowSoft: 'rgba(43,27,38,0.05)', moon: '#FFFFFF', dashed: '#D9C2CB',
  phase: { period: '#E0567F', follicular: '#F2A07B', ovulation: '#E9B949', luteal: '#9C82D6' },
  hero: {
    luteal: { bg: '#E8DEFA', deco: '#DDCFF7', lab: '#4B3680', tit: '#2A1A55' },
    period: { bg: '#FBDDE6', deco: '#F7C9D7', lab: '#8A1F45', tit: '#5A1530' },
    follicular: { bg: '#FFE1D2', deco: '#FFD2BD', lab: '#7A3A1C', tit: '#4A1E0A' },
    ovulation: { bg: '#FFEFC2', deco: '#FFE3A0', lab: '#6E5208', tit: '#3F2E04' },
  },
  moodTints: ['#E8DEFA', '#F3E3E8', '#FFEFC2', '#FFE1D2', '#FBDDE6'],
  danger: '#A3264F', scrim: 'rgba(43,27,38,0.45)',
  dotOff: '#E9D9DF', ring: '#E9D9DF', swatchInset: 'rgba(0,0,0,0.08)', knobOff: '#CDBDE6', badge: '#E0567F', onBadge: '#FFFFFF',
  goal: { Energy: ['#E8DEFA', '#3B2768', '#9C82D6'], Skin: ['#FBDDE6', '#6B1E3A', '#E0567F'], Fitness: ['#FFE1D2', '#5C2A14', '#E07A4F'], Food: ['#FFEFC2', '#5A430A', '#C9971E'], Mood: ['#E8DEFA', '#3B2768', '#9C82D6'], Period: ['#FBDDE6', '#6B1E3A', '#E0567F'] },
};

export const dark: Theme = {
  dark: true,
  bg: '#1C1418', card: '#271D22', line: '#3A2C33', ink: '#F8EEF1', muted: '#BCA9B3',
  action: '#F8EEF1', onAction: '#2B1B26', accent: '#F48FB0', plusOnAction: '#C93A6E',
  tintPeriod: '#4A2433', onTintPeriod: '#FBDDE6', tintFoll: '#4A2E22', onTintFoll: '#FFE1D2',
  tintOv: '#4A3B14', onTintOv: '#FFEFC2', tintLut: '#352A4F', onTintLut: '#E8DEFA',
  skinInk: '#FBDDE6', check: '#5A4650', panel: '#2A2238', panelLine: '#3A2F52', panelLabel: '#CDBDE6',
  periodStrong: '#EB6E94', onPeriodStrong: '#2B1B26', flowOn: '#C93A6E', onFlowOn: '#FFFFFF', legendPeriod: '#F48FB0', legendFertile: '#F5D27A',
  predictedInk: '#FBDDE6', predictedBorder: '#F48FB0', selectRing: '#A991E0', dropLight: '#F4B6C9', dropStrong: '#EB6E94',
  shadow: 'rgba(0,0,0,0.4)', shadowSoft: 'rgba(43,27,38,0.05)', moon: '#F8EEF1', dashed: '#5A4650',
  phase: { period: '#EB6E94', follicular: '#F2A07B', ovulation: '#E9B949', luteal: '#A991E0' },
  hero: {
    luteal: { bg: '#352A4F', deco: '#41345E', lab: '#CDBDE6', tit: '#F1EBFC' },
    period: { bg: '#4A2433', deco: '#5A2C3E', lab: '#FBDDE6', tit: '#FFF0F5' },
    follicular: { bg: '#4A2E22', deco: '#553528', lab: '#FFE1D2', tit: '#FFF3EC' },
    ovulation: { bg: '#4A3B14', deco: '#5A4818', lab: '#FFEFC2', tit: '#FFF8E1' },
  },
  moodTints: ['#352A4F', '#3A2C33', '#4A3B14', '#4A2E22', '#4A2433'],
  danger: '#F48FB0', scrim: 'rgba(0,0,0,0.6)',
  dotOff: '#3A2C33', ring: '#3A2C33', swatchInset: 'rgba(255,255,255,0.3)', knobOff: '#CDBDE6', badge: '#EB6E94', onBadge: '#2B1B26',
  goal: { Energy: ['#352A4F', '#E8DEFA', '#A991E0'], Skin: ['#4A2433', '#FBDDE6', '#EB6E94'], Fitness: ['#4A2E22', '#FFE1D2', '#E07A4F'], Food: ['#4A3B14', '#FFEFC2', '#E9B949'], Mood: ['#352A4F', '#E8DEFA', '#A991E0'], Period: ['#4A2433', '#FBDDE6', '#EB6E94'] },
};

const Ctx = createContext<Theme>(light);
export const ThemeProvider = ({ theme, children }: { theme: Theme; children: React.ReactNode }) => (
  <Ctx.Provider value={theme}>{children}</Ctx.Provider>
);
export const useTheme = () => useContext(Ctx);

// Fonts: one family name per weight, so glyphs match the design exactly.
export const F = {
  400: 'Manrope_400Regular',
  500: 'Manrope_500Medium',
  600: 'Manrope_600SemiBold',
  700: 'Manrope_700Bold',
  800: 'Manrope_800ExtraBold',
  serif: 'InstrumentSerif_400Regular',
  serifItalic: 'InstrumentSerif_400Regular_Italic',
} as const;
