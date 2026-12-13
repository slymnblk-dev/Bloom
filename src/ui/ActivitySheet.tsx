// Log her own activity (walk, run, class…) for a day, and see / remove what's logged.
import React, { useState } from 'react';
import { View } from 'react-native';
import { F, useTheme } from '@/theme/theme';
import { ActivityKind, useStore } from '@/state/store';
import { ISODate } from '@/lib/dates';
import { workoutById } from '@/lib/daySummary';
import { Text } from '@/ui/Text';
import { Tap } from '@/ui/motion';
import { Icon } from '@/ui/Icon';
import { Cta } from '@/ui/Onboard';
import { Label, Seg, Sheet, Stepper } from '@/ui/Sheet';
import { useUndo } from '@/ui/Undo';

export const KINDS: [ActivityKind, string][] = [['walk', 'Walk'], ['run', 'Run'], ['yoga', 'Yoga'], ['gym', 'Gym'], ['other', 'Other']];
const kindLabel = (k: ActivityKind) => KINDS.find(([x]) => x === k)?.[1] ?? 'Other';

export function ActivitySheet({ day, onClose }: { day: ISODate; onClose: () => void }) {
  const t = useTheme();
  const { s, dispatch } = useStore();
  const undo = useUndo();
  const [kind, setKind] = useState<ActivityKind>('walk');
  const [min, setMin] = useState(30);
  const rows: [string, string, () => void][] = [
    ...(s.workoutLog[day] ?? []).map((id, i): [string, string, () => void] => {
      const w = workoutById(id);
      return [`${w?.title ?? 'Workout'}`, `${w?.min ?? 0} min · Bloom workout`, () => {
        dispatch({ type: 'unWorkout', date: day, index: i });
        undo.show('Workout removed', () => dispatch({ type: 'workoutDone', id, date: day }));
        onClose(); // so the Undo toast is reachable
      }];
    }),
    ...(s.activities[day] ?? []).map((a): [string, string, () => void] => [kindLabel(a.kind), `${a.min} min`, () => {
      dispatch({ type: 'removeActivity', date: day, id: a.id });
      undo.show('Activity removed', () => dispatch({ type: 'addActivity', date: day, activity: a }));
      onClose();
    }]),
  ];
  const add = () => {
    dispatch({ type: 'addActivity', date: day, activity: { id: 'a' + Date.now(), kind, min } });
    onClose();
  };
  return (
    <Sheet a="Log " b="activity" onClose={onClose}>
      {rows.length > 0 && (
        <View style={{ gap: 8 }}>
          {rows.map(([title, sub, remove], i) => (
            <View key={i} style={{ minHeight: 56, borderRadius: 18, borderWidth: 1, borderColor: t.line, backgroundColor: t.card, paddingLeft: 16, paddingRight: 4, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View style={{ flex: 1, gap: 1 }}>
                <Text style={{ fontSize: 15, fontFamily: F[800], color: t.ink }}>{title}</Text>
                <Text style={{ fontSize: 12, fontFamily: F[700], color: t.muted }}>{sub}</Text>
              </View>
              <Tap accessibilityRole="button" accessibilityLabel={`Remove ${title}`} onPress={remove} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="close" size={16} color={t.muted} width={2} />
              </Tap>
            </View>
          ))}
        </View>
      )}
      <Label>What did you do?</Label>
      <Seg value={kind} onChange={setKind} options={KINDS} />
      <Stepper label="Minutes" value={min} text={`${min} min`} min={5} max={240} onChange={(v) => setMin(v < min ? Math.max(5, min - 5) : Math.min(240, min + 5))} />
      <Cta label="Add activity" arrow={false} onPress={add} />
    </Sheet>
  );
}
