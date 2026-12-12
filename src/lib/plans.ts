// Workouts + food per phase. Luteal matches the prototype word for word.
import type { Phase } from './cycle';

export interface Move { name: string; sec: number; cue: string }
export interface Workout { id: string; title: string; sub: string; min: number; intensity: string; gear: string; adj: string; moves: Move[] }
export interface Meal { title: string; sub: string; why: string; short: string; items: [string, string][] }

const m = (name: string, min: number, cue: string): Move => ({ name, sec: min * 60, cue });

export const WORKOUTS: Record<Phase, [Workout, Workout]> = {
  luteal: [
    { id: 'lut-a', title: 'Gentle Pilates', sub: 'Soft strength for slower days', min: 25, intensity: 'Low', gear: 'Mat', adj: 'gentle', moves: [
      m('Breathing + warm-up', 3, 'Breathe in through your nose, out through your mouth. Let your shoulders drop.'),
      m('Pelvic tilts', 4, 'Lie on your back, knees bent. Slowly tilt your hips and press your back down.'),
      m('Glute bridge', 6, 'Lift your hips, hold for two breaths, lower slowly.'),
      m('Side-lying leg lifts', 6, 'Lift your top leg slowly. Switch sides halfway.'),
      m('Child’s pose stretch', 6, 'Sit back on your heels and rest. You did well.')] },
    { id: 'lut-b', title: 'Slow yoga flow', sub: 'Stretch, breathe, unwind', min: 20, intensity: 'Low', gear: 'Mat', adj: 'calm', moves: [
      m('Seated breathing', 3, 'Sit tall. Slow breaths in and out.'), m('Cat-cow', 4, 'Round and arch your back with each breath.'),
      m('Low lunge stretch', 5, 'Step one foot forward, sink your hips. Switch halfway.'), m('Supine twist', 4, 'Lie down, let your knees fall to one side. Switch halfway.'),
      m('Legs up the wall', 4, 'Rest your legs on a wall and breathe.')] },
  ],
  period: [
    { id: 'per-a', title: 'Restful yoga', sub: 'Very gentle, for heavy days', min: 15, intensity: 'Very low', gear: 'Mat', adj: 'restful', moves: [
      m('Belly breathing', 3, 'One hand on your belly. Let it rise and fall.'), m('Child’s pose', 3, 'Knees wide, arms long. Let your back soften.'),
      m('Cat-cow', 3, 'Slow and small. Only what feels good.'), m('Supine twist', 3, 'Let your knees fall to one side. Switch halfway.'),
      m('Legs up the wall', 3, 'Rest and breathe. Cramps often ease here.')] },
    { id: 'per-b', title: 'Easy walk', sub: 'Fresh air, no pressure', min: 20, intensity: 'Very low', gear: 'None', adj: 'easy', moves: [
      m('Slow start', 5, 'Walk at an easy pace. Relax your shoulders.'), m('Steady walk', 10, 'Keep a pace where you can still chat.'), m('Slow down + stretch', 5, 'Walk slowly, then stretch your calves.')] },
  ],
  follicular: [
    { id: 'fol-a', title: 'Strength + cardio', sub: 'Build up while energy rises', min: 35, intensity: 'Medium', gear: 'Dumbbells', adj: 'strong', moves: [
      m('Warm-up', 5, 'March in place, roll your shoulders.'), m('Squats', 6, 'Sit back like into a chair. Chest up.'), m('Push-ups', 6, 'On your knees is great. Slow and steady.'),
      m('Lunges', 6, 'Step forward, lower gently. Switch legs.'), m('Cardio intervals', 8, '30 seconds fast, 30 seconds easy.'), m('Stretch', 4, 'Hold each stretch for a few breaths.')] },
    { id: 'fol-b', title: 'Dance cardio', sub: 'Fun, sweaty, light on joints', min: 30, intensity: 'Medium', gear: 'None', adj: 'joyful', moves: [
      m('Warm-up', 5, 'Easy steps side to side.'), m('Groove block', 10, 'Follow the beat. Big arms, light feet.'), m('Power block', 10, 'Bigger moves, faster beat.'), m('Cool down', 5, 'Slow sways and deep breaths.')] },
  ],
  ovulation: [
    { id: 'ovu-a', title: 'HIIT intervals', sub: 'Go strong while energy peaks', min: 20, intensity: 'High', gear: 'None', adj: 'powerful', moves: [
      m('Warm-up', 4, 'Jog in place, swing your arms.'), m('Jump squats', 4, '40 seconds on, 20 seconds rest.'), m('Mountain climbers', 4, 'Fast knees, strong core.'),
      m('Burpees', 4, 'Step back instead of jumping if you like.'), m('Cool down', 4, 'Walk it out and stretch.')] },
    { id: 'ovu-b', title: 'Power circuit', sub: 'Full body, three rounds', min: 25, intensity: 'High', gear: 'Dumbbells', adj: 'powerful', moves: [
      m('Warm-up', 5, 'Arm circles and leg swings.'), m('Round 1', 6, 'Squat to press, rows, plank.'), m('Round 2', 6, 'Same moves, a bit faster.'), m('Round 3', 6, 'Last round, give it all.'), m('Stretch', 2, 'Breathe and stretch.')] },
  ],
};

export const WHY_MOVE: Record<Phase, string> = {
  luteal: 'Energy often dips before your period. Slow moves keep you strong, not drained.',
  period: 'Rest is productive. Gentle movement can ease cramps without wearing you out.',
  follicular: 'Energy is rising. Your body handles new challenges well now.',
  ovulation: 'Energy often peaks now. A great time for your hardest session.',
};

export const MEALS: Record<Phase, Meal> = {
  luteal: { title: 'Magnesium snack', sub: 'Small, kind fuel for slower days', short: 'Many women crave sweets now. These help you feel steadier.', why: 'Many women crave sweets before their period. Magnesium-rich foods can help you feel steadier.',
    items: [['Dark chocolate + almonds', 'A few squares, a small handful'], ['Banana + peanut butter', 'Quick and filling'], ['Yogurt + pumpkin seeds', 'Add berries if you like']] },
  period: { title: 'Iron-rich bowl', sub: 'Warm food for heavy days', short: 'You lose iron now. These help your body refill.', why: 'You lose iron on your period. Iron-rich food with a little vitamin C helps your body use it.',
    items: [['Lentil soup + lemon', 'A squeeze of lemon on top'], ['Spinach + egg toast', 'Wholegrain bread'], ['Warm oats + raisins', 'Cinnamon if you like']] },
  follicular: { title: 'Fresh & light', sub: 'Light meals for rising energy', short: 'Energy is rising. Fresh meals with protein keep you going.', why: 'Energy rises now. Fresh, light meals with protein keep you going.',
    items: [['Big salad + eggs', 'Lots of greens'], ['Sprouts + hummus wrap', 'Crunchy and quick'], ['Smoothie bowl', 'Berries, seeds, yogurt']] },
  ovulation: { title: 'Fiber & greens', sub: 'Steady fuel at your peak', short: 'Fiber and greens keep your energy steady at your peak.', why: 'Fiber and greens keep energy steady while you are most active.',
    items: [['Quinoa + roasted veg', 'Make extra for tomorrow'], ['Broccoli + salmon', 'Or tofu'], ['Apple + almond butter', 'A crunchy snack']] },
};
