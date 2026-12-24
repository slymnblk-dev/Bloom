// Which tips to show (skin, move, eat, to-dos). Follows her phase, except when a
// phase would be a guess or wrong: pregnancy, hormonal birth control, no period
// logged yet, or a period that is more than two weeks late.
import type { AppState } from '@/state/store';
import { cycleInfo } from './cycle';
import { ISODate } from './dates';
import { ENERGY_TIP } from './habits';
import { stageRules } from './lifeStage';
import { PHASES } from './content';
import { MEALS, Meal, WHY_MOVE, WORKOUTS, Workout } from './plans';
import type { Phase } from './cycle';

export type TipKind = Phase | 'steady' | 'pregnant';
export const LONG_LATE = 14; // days after which "luteal" is no longer a fair guess

type Who = Pick<AppState, 'cycle' | 'lifeStage'>;

export function tipKind(s: Who, date: ISODate): TipKind {
  if (s.lifeStage === 3) return 'pregnant';
  const i = cycleInfo(s.cycle, date);
  if (!stageRules(s.lifeStage).phases || !i || i.daysUntilPeriod < -LONG_LATE) return 'steady';
  return i.phase;
}

const WALK = WORKOUTS.period[1];
const YOGA = WORKOUTS.luteal[1];
const m = (name: string, min: number, cue: string) => ({ name, sec: min * 60, cue });
export const STRETCH: Workout = {
  id: 'ste-b', title: 'Gentle stretch', sub: 'Seated and slow', min: 15, intensity: 'Very low', gear: 'Chair', adj: 'gentle', moves: [
    m('Seated breathing', 3, 'Sit tall. Slow breaths in and out.'), m('Shoulder rolls', 3, 'Roll your shoulders back, slow and wide.'),
    m('Side stretch', 3, 'One arm up, lean gently. Switch halfway.'), m('Ankle circles', 3, 'Lift one foot and draw slow circles. Switch halfway.'),
    m('Slow breathing', 3, 'Rest your hands in your lap and breathe.')],
};
const PLATE: Meal = {
  title: 'Balanced plate', sub: 'Simple food, steady energy', short: 'Protein, fiber and vegetables keep your energy steady.',
  why: 'Meals with protein, fiber and vegetables keep your energy steady through the day.',
  items: [MEALS.period.items[0], MEALS.ovulation.items[0], MEALS.luteal.items[2]],
};
const CALM_SKIN = { title: 'Calm & simple', text: 'Cleanse, hydrate, protect. That is all your skin needs today.', chips: ['Gentle cleanse', 'Gel moisturizer', 'Daily SPF'] };

const own = (k: TipKind): k is Phase => k !== 'steady' && k !== 'pregnant';

export const workoutsFor = (k: TipKind): [Workout, Workout] => (own(k) ? WORKOUTS[k] : k === 'pregnant' ? [WALK, STRETCH] : [YOGA, WALK]);
export const whyMove = (k: TipKind): string => (own(k) ? WHY_MOVE[k]
  : k === 'pregnant' ? 'Gentle movement can feel good now. Ask your doctor or midwife what suits you.' : 'A little movement most days lifts your mood and sleep. Pick what feels good.');
export const mealFor = (k: TipKind): Meal => (own(k) ? MEALS[k] : PLATE);
export const skinFor = (k: TipKind) => (own(k) ? PHASES[k].skin : CALM_SKIN);
export const energyTip = (k: TipKind): string => (own(k) ? ENERGY_TIP[k] : 'Pick the one thing that matters most today. The rest can wait.');

export const workoutById = (id: string | undefined): Workout | undefined => [...Object.values(WORKOUTS).flat(), STRETCH].find((w) => w.id === id);
