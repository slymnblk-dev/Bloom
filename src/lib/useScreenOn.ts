// Keeps the phone's screen on while `on` is true (a running workout). As soon as
// she pauses, finishes or leaves, the phone may sleep again to save battery.
import { useEffect } from 'react';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';

const TAG = 'workout';

export function useScreenOn(on: boolean) {
  useEffect(() => {
    if (!on) return;
    // Not possible right now (old browser, low battery): the workout just carries on.
    const started = activateKeepAwakeAsync(TAG).catch(() => {});
    return () => { started.then(() => deactivateKeepAwake(TAG)).catch(() => {}); };
  }, [on]);
}
