// Schedules local reminders on the phone (no server). Re-plans whenever
// her cycle or reminder settings change.
import { useEffect } from 'react';
import * as Notifications from 'expo-notifications';
import { useStore } from '@/state/store';
import { plan } from './reminders';

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

export async function askPermission(): Promise<boolean> {
  const cur = await Notifications.getPermissionsAsync();
  if (cur.granted) return true;
  return (await Notifications.requestPermissionsAsync()).granted;
}

export function useReminderSync() {
  const { s } = useStore();
  const key = JSON.stringify([s.reminders, s.cycle, s.today, s.onboarded]);
  useEffect(() => {
    if (!s.onboarded) return;
    (async () => {
      const perm = await Notifications.getPermissionsAsync();
      await Notifications.cancelAllScheduledNotificationsAsync();
      if (!perm.granted) return;
      for (const p of plan(s)) {
        const [h, m] = p.time.split(':').map(Number);
        const trigger: Notifications.NotificationTriggerInput = p.daily
          ? { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: h, minute: m }
          : { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(`${p.date}T${p.time}:00`) };
        await Notifications.scheduleNotificationAsync({ identifier: p.id, content: { title: p.title, body: p.body }, trigger });
      }
    })().catch(() => {});
  }, [key]);
}
