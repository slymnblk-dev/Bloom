// Phase copy, the same words as the approved prototype.
import { CycleInfo, Phase } from './cycle';

export interface PhaseContent {
  name: string;
  move: [string, string];
  eat: [string, string];
  skin: { title: string; text: string; chips: string[] };
}

export const PHASES: Record<Phase, PhaseContent> = {
  luteal: {
    name: 'Luteal phase',
    move: ['Gentle Pilates', '25 min · low impact'],
    eat: ['Magnesium snack', 'Small, kind fuel'],
    skin: { title: 'Breakout-prone', text: 'Oil may rise before your period. Keep it light and gentle.', chips: ['Gentle cleanse', 'Gel moisturizer', 'Hands off'] },
  },
  period: {
    name: 'Period',
    move: ['Restful yoga', '15 min · very gentle'],
    eat: ['Iron-rich bowl', 'Lentils, spinach, lemon'],
    skin: { title: 'Dry & sensitive', text: 'Skin may feel thirsty and reactive. Go rich and soft.', chips: ['Rich cream', 'Skip scrubs', 'Extra water'] },
  },
  follicular: {
    name: 'Follicular',
    move: ['Strength + cardio', '35 min · build up'],
    eat: ['Fresh & light', 'Salads, eggs, sprouts'],
    skin: { title: 'Fresh & bouncy', text: 'A good time to try new products. Skin often bounces back fast.', chips: ['Gentle exfoliant', 'Vitamin C', 'Daily SPF'] },
  },
  ovulation: {
    name: 'Ovulation',
    move: ['HIIT intervals', '20 min · go strong'],
    eat: ['Fiber & greens', 'Keep energy steady'],
    skin: { title: 'Peak glow', text: 'Skin often looks its best now. Keep it simple and protected.', chips: ['SPF', 'Light makeup', 'Hydrate'] },
  },
};

function days(n: number) {
  return n === 1 ? '1 day' : `${n} days`;
}

/** "Period in 6 days" style line under the phase name. */
export function heroLine(i: CycleInfo): string {
  if (i.late) return `Period ${days(-i.daysUntilPeriod)} late · log it when it starts`;
  switch (i.phase) {
    case 'period':
      return `Day ${i.day} of ${i.periodLength} · rest is productive`;
    case 'follicular':
      return `Energy rising · ovulation in ~${days(i.ovulationDay - i.day)}`;
    case 'ovulation':
      return 'Fertile window · peak energy';
    default:
      return i.daysUntilPeriod === 0 ? 'Period due today · energy may dip' : i.daysUntilPeriod === 1 ? 'Period tomorrow · energy may dip' : `Period in ${days(i.daysUntilPeriod)} · energy may dip`;
  }
}

/** Short status chip, e.g. "Period in 6 days". */
export function periodChip(i: CycleInfo): string {
  if (i.late) return `${days(-i.daysUntilPeriod)} late`;
  if (i.phase === 'period') return `Period day ${i.day}`;
  if (i.daysUntilPeriod === 0) return 'Period due today';
  if (i.daysUntilPeriod === 1) return 'Period tomorrow';
  return `Period in ${days(i.daysUntilPeriod)}`;
}

export const PHASE_SHORT: Record<Phase, string> = { period: 'Period', follicular: 'Follicular', ovulation: 'Ovulation', luteal: 'Luteal' };

// Skin hub: one line + tonight's steps per phase (luteal matches the prototype).
export const SKIN_HUB: Record<Phase, { line: string; steps: [string, string][] }> = {
  luteal: { line: 'Oil may rise before your period. Keep it light.', steps: [['Gentle cleanser', 'Lukewarm water, 30 seconds'], ['Hydrating toner', 'Pat in, don’t rub'], ['Light moisturizer', 'Gel textures feel best now'], ['Hands off', 'Try not to pick spots']] },
  period: { line: 'Skin may feel thirsty and reactive. Go rich and soft.', steps: [['Gentle cleanser', 'No scrubbing tonight'], ['Soothing serum', 'Calm any redness'], ['Rich cream', 'A thicker layer helps'], ['Early night', 'Rest shows on your skin']] },
  follicular: { line: 'A good time to try new products.', steps: [['Gentle cleanser', 'Lukewarm water, 30 seconds'], ['Exfoliant', '2x a week, not more'], ['Vitamin C (AM)', 'Glow builds now'], ['Light moisturizer', 'Keep it simple']] },
  ovulation: { line: 'Skin often looks its best now. Keep it protected.', steps: [['Gentle cleanser', 'Remove the day'], ['Hydrating toner', 'Pat in, don’t rub'], ['Light moisturizer', 'Skip heavy creams'], ['SPF tomorrow', 'Set it by your keys']] },
};
