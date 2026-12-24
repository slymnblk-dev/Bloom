// Schedules local reminders on the phone (no server). Re-plans whenever
// her cycle or reminder settings change.
import { useEffect, useState } from 'react';
import { AppState, Platform } from 'react-native';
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

// Tells the sync below to plan again (permission was just given).
const listeners = new Set<() => void>();

export async function permissionGranted(): Promise<boolean> {
  return (await Notifications.getPermissionsAsync()).granted;
}

export async function askPermission(): Promise<boolean> {
  await ensureChannel();
  const cur = await Notifications.getPermissionsAsync();
  if (cur.granted) return true;
  const { granted } = await Notifications.requestPermissionsAsync();
  if (granted) listeners.forEach((f) => f());
  return granted;
}

export function useReminderSync() {
  const { s } = useStore();
  const [again, setAgain] = useState(0);
  // Plan again when she allows notifications, or comes back from the phone settings.
  useEffect(() => {
    const f = () => setAgain((n) => n + 1);
    listeners.add(f);
    const sub = AppState.addEventListener('change', (st) => { if (st === 'active') f(); });
    return () => { listeners.delete(f); sub.remove(); };
  }, []);
  const key = JSON.stringify([again, s.reminders, s.cycle, s.today, s.onboarded, s.lang, s.lifeStage]);
  useEffect(() => {
    // Not onboarded = brand new, or she just deleted everything: no old reminders may arrive.
    if (!s.onboarded) { Notifications.cancelAllScheduledNotificationsAsync().catch(() => {}); return; }
    let stale = false; // a newer plan started: this one stops, so nothing is scheduled twice
    (async () => {
      await ensureChannel();
      const perm = await Notifications.getPermissionsAsync();
      await Notifications.cancelAllScheduledNotificationsAsync();
      if (!perm.granted) return;
      const d = new Date();
      for (const p of plan(s, `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`)) {
        if (stale) return;
        const [h, m] = p.time.split(':').map(Number);
        const trigger: Notifications.NotificationTriggerInput = p.daily
          ? { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: h, minute: m }
          : { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(`${p.date}T${p.time}:00`) };
        // One reminder that can't be set must not stop the others.
        await Notifications.scheduleNotificationAsync({ identifier: p.id, content: { title: tr(p.title), body: tr(p.body) }, trigger: { ...trigger, channelId: 'reminders' } as Notifications.NotificationTriggerInput }).catch(() => {});
      }
    })().catch(() => {});
    return () => { stale = true; };
  }, [key]);
}
