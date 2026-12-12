// Schedules local reminders on the phone (no server). Re-plans whenever
// her cycle or reminder settings change.
import { useEffect } from 'react';
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { useStore } from '@/state/store';
import { plan } from './reminders';
import { tr } from '@/i18n';

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

// Android 13+ only shows the permission prompt once a channel exists.
async function ensureChannel() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('reminders', { name: 'Reminders', importance: Notifications.AndroidImportance.DEFAULT });
  }
}

export async function permissionGranted(): Promise<boolean> {
  return (await Notifications.getPermissionsAsync()).granted;
}

export async function askPermission(): Promise<boolean> {
  await ensureChannel();
  const cur = await Notifications.getPermissionsAsync();
  if (cur.granted) return true;
  return (await Notifications.requestPermissionsAsync()).granted;
}

export function useReminderSync() {
  const { s } = useStore();
  const key = JSON.stringify([s.reminders, s.cycle, s.today, s.onboarded, s.lang, s.lifeStage]);
  useEffect(() => {
    if (!s.onboarded) return;
    (async () => {
      await ensureChannel();
      const perm = await Notifications.getPermissionsAsync();
      await Notifications.cancelAllScheduledNotificationsAsync();
      if (!perm.granted) return;
      for (const p of plan(s)) {
        const [h, m] = p.time.split(':').map(Number);
        const trigger: Notifications.NotificationTriggerInput = p.daily
          ? { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: h, minute: m }
          : { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(`${p.date}T${p.time}:00`) };
        await Notifications.scheduleNotificationAsync({ identifier: p.id, content: { title: tr(p.title), body: tr(p.body) }, trigger: { ...trigger, channelId: 'reminders' } as Notifications.NotificationTriggerInput });
      }
    })().catch(() => {});
  }, [key]);
}
