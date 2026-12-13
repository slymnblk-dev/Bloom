// Which day a screen is editing: today, or a past day opened from the Calendar (?date=YYYY-MM-DD).
// Future or malformed dates fall back to today.
import { useLocalSearchParams } from 'expo-router';
import { ISODate } from '@/lib/dates';
import { useStore } from './store';

export function pickDay(param: string | string[] | undefined, today: ISODate): ISODate {
  const d = Array.isArray(param) ? param[0] : param;
  return d && /^\d{4}-\d{2}-\d{2}$/.test(d) && d <= today ? (d as ISODate) : today;
}

export function useDay() {
  const { s } = useStore();
  const { date } = useLocalSearchParams<{ date?: string }>();
  const day = pickDay(date, s.today);
  return { day, past: day !== s.today };
}
